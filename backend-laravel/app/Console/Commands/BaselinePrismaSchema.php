<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class BaselinePrismaSchema extends Command
{
    protected $signature = 'db:baseline-prisma';

    protected $description = 'Validate the existing Prisma schema and record Laravel initial migrations';

    private const MIGRATIONS = [
        '2026_12_06_000000_create_product_table' => ['Product'],
        '2026_12_06_000001_create_user_table' => ['User'],
        '2026_12_06_000002_create_order_tables' => ['Order', 'OrderItem'],
    ];

    public function handle(): int
    {
        if (DB::connection()->getDriverName() !== 'pgsql') {
            $this->error('Baseline yalnız PostgreSQL bağlantısında işləyir.');

            return self::FAILURE;
        }

        $differences = $this->schemaDifferences();
        if ($differences !== []) {
            $this->error('Prisma sxemi Laravel baseline gözləntisinə uyğun deyil:');
            foreach ($differences as $difference) {
                $this->line(' - '.$difference);
            }

            return self::FAILURE;
        }

        DB::transaction(function (): void {
            DB::table('migrations')->lockForUpdate()->get();
            $nextBatch = ((int) DB::table('migrations')->max('batch')) + 1;
            foreach (self::MIGRATIONS as $migration => $tables) {
                if (DB::table('migrations')->where('migration', $migration)->exists()) {
                    continue;
                }
                DB::table('migrations')->insert([
                    'migration' => $migration,
                    'batch' => $nextBatch,
                ]);
                $this->info($migration.' ['.implode(', ', $tables).']');
            }
        });

        $this->info('Prisma sxemi Laravel üçün baseline edildi.');

        return self::SUCCESS;
    }

    private function schemaDifferences(): array
    {
        $tables = DB::table('information_schema.tables')->where('table_schema', 'public')
            ->whereIn('table_name', ['Product', 'User', 'Order', 'OrderItem'])->pluck('table_name')->all();
        $missingTables = array_diff(['Product', 'User', 'Order', 'OrderItem'], $tables);
        if ($missingTables !== []) {
            return array_map(fn (string $table): string => $table.' cədvəli yoxdur', $missingTables);
        }
        $expected = [
            'Product' => [
                'id' => ['uuid', 'NO', 'gen_random_uuid()'], 'name' => ['character varying', 'NO', null, 100],
                'description' => ['text', 'YES', null], 'price' => ['numeric', 'NO', null, null, 12, 2],
                'stock' => ['integer', 'NO', null], 'category' => ['text', 'NO', null],
                'imageUrl' => ['text', 'NO', null], 'createdAt' => ['timestamp without time zone', 'NO', 'CURRENT_TIMESTAMP'],
                'updatedAt' => ['timestamp without time zone', 'NO', 'CURRENT_TIMESTAMP'],
            ],
            'User' => [
                'id' => ['uuid', 'NO', 'gen_random_uuid()'], 'name' => ['character varying', 'NO', null, 100],
                'email' => ['character varying', 'NO', null, 254], 'passwordHash' => ['text', 'NO', null],
                'role' => ['USER-DEFINED', 'NO', "'USER'::\"Role\""],
                'createdAt' => ['timestamp without time zone', 'NO', 'CURRENT_TIMESTAMP'],
            ],
            'Order' => [
                'id' => ['uuid', 'NO', 'gen_random_uuid()'], 'userId' => ['uuid', 'NO', null],
                'name' => ['character varying', 'NO', null, 100], 'phone' => ['character varying', 'NO', null, 32],
                'address' => ['text', 'NO', null], 'totalPrice' => ['numeric', 'NO', null, null, 30, 2],
                'status' => ['USER-DEFINED', 'NO', "'pending'::\"OrderStatus\""],
                'createdAt' => ['timestamp without time zone', 'NO', 'CURRENT_TIMESTAMP'],
            ],
            'OrderItem' => [
                'id' => ['uuid', 'NO', 'gen_random_uuid()'], 'orderId' => ['uuid', 'NO', null],
                'productId' => ['uuid', 'NO', null], 'productName' => ['character varying', 'NO', null, 100],
                'imageUrl' => ['text', 'YES', null], 'quantity' => ['integer', 'NO', null],
                'unitPrice' => ['numeric', 'NO', null, null, 12, 2],
            ],
        ];
        $columns = DB::table('information_schema.columns')->where('table_schema', 'public')
            ->whereIn('table_name', array_keys($expected))->get()->keyBy(fn ($row) => $row->table_name.'.'.$row->column_name);
        $differences = [];
        foreach ($expected as $table => $definitions) {
            $actualNames = $columns->filter(fn ($column) => $column->table_name === $table)->keys();
            foreach ($definitions as $name => $definition) {
                [$type, $nullable, $default] = $definition;
                $length = $definition[3] ?? null;
                $precision = $definition[4] ?? null;
                $scale = $definition[5] ?? null;
                $key = $table.'.'.$name;
                $column = $columns->get($key);
                if ($column === null) {
                    $differences[] = $key.' yoxdur';

                    continue;
                }
                $actualType = $column->data_type;
                $actualLength = $column->character_maximum_length;
                $actualPrecision = $column->numeric_precision;
                $actualScale = $column->numeric_scale;
                if ($actualType !== $type || $column->is_nullable !== $nullable
                    || ($default !== null && $column->column_default !== $default)
                    || ($length !== null && (int) $actualLength !== $length)
                    || ($precision !== null && ((int) $actualPrecision !== $precision || (int) $actualScale !== $scale))) {
                    $differences[] = $key.' gözlənilən '.$type.'/'.$nullable.' default='.$default
                        .' uzunluq='.$length.' precision='.$precision.','.$scale
                        .'; faktiki '.$actualType.'/'.$column->is_nullable.' default='.$column->column_default
                        .' uzunluq='.$actualLength.' precision='.$actualPrecision.','.$actualScale;
                }
            }
            $expectedNames = array_map(fn ($name) => $table.'.'.$name, array_keys($definitions));
            foreach ($actualNames->diff($expectedNames) as $extra) {
                $differences[] = $extra.' gözlənilməyən sütundur';
            }
        }

        $differences = [...$differences, ...$this->enumDifferences(), ...$this->constraintDifferences()];

        return array_values(array_unique($differences));
    }

    private function enumDifferences(): array
    {
        $expected = ['Role' => ['USER', 'ADMIN'], 'OrderStatus' => ['pending', 'confirmed', 'delivered', 'cancelled']];
        $actual = DB::select("SELECT t.typname AS name, array_to_json(array_agg(e.enumlabel ORDER BY e.enumsortorder))::text AS labels
            FROM pg_type t JOIN pg_enum e ON e.enumtypid=t.oid JOIN pg_namespace n ON n.oid=t.typnamespace
            WHERE n.nspname='public' AND t.typname IN ('Role','OrderStatus') GROUP BY t.typname");
        $found = collect($actual)->keyBy('name');
        $errors = [];
        foreach ($expected as $name => $labels) {
            $raw = $found->get($name)?->labels;
            $got = is_string($raw) ? json_decode($raw, true) : null;
            if ($got !== $labels) {
                $errors[] = 'enum '.$name.' gözlənilən '.implode(',', $labels).'; faktiki '.(is_array($got) ? implode(',', $got) : 'yoxdur');
            }
        }

        return $errors;
    }

    private function constraintDifferences(): array
    {
        $expected = [
            'Product_pkey' => 'PRIMARY KEY (id)',
            'Product_price_positive' => "CHECK (((price > (0)::numeric) AND (price <> 'NaN'::numeric)))",
            'Product_stock_nonnegative' => 'CHECK ((stock >= 0))',
            'User_pkey' => 'PRIMARY KEY (id)',
            'Order_pkey' => 'PRIMARY KEY (id)',
            'Order_totalPrice_positive' => "CHECK (((\"totalPrice\" > (0)::numeric) AND (\"totalPrice\" <> 'NaN'::numeric)))",
            'Order_userId_fkey' => 'FOREIGN KEY ("userId") REFERENCES "User"(id) ON UPDATE CASCADE ON DELETE RESTRICT',
            'OrderItem_pkey' => 'PRIMARY KEY (id)',
            'OrderItem_quantity_positive' => 'CHECK ((quantity > 0))',
            'OrderItem_unitPrice_positive' => "CHECK (((\"unitPrice\" > (0)::numeric) AND (\"unitPrice\" <> 'NaN'::numeric)))",
            'OrderItem_orderId_fkey' => 'FOREIGN KEY ("orderId") REFERENCES "Order"(id) ON UPDATE CASCADE ON DELETE CASCADE',
        ];
        $actual = DB::select("SELECT conname AS name, pg_get_constraintdef(oid) AS definition
            FROM pg_constraint WHERE connamespace='public'::regnamespace AND conrelid IN
            ('\"Product\"'::regclass,'\"User\"'::regclass,'\"Order\"'::regclass,'\"OrderItem\"'::regclass)");
        $found = collect($actual)->keyBy('name');
        $errors = [];
        foreach ($expected as $name => $definition) {
            $got = $found->get($name)?->definition;
            if ($got !== $definition) {
                $errors[] = $name.' gözlənilən '.$definition.'; faktiki '.($got ?? 'yoxdur');
            }
        }

        $indexes = DB::select("SELECT indexname, indexdef FROM pg_indexes WHERE schemaname='public'");
        $expectedIndexes = ['User_email_key', 'Order_userId_idx', 'OrderItem_orderId_productId_key'];
        $indexNames = array_column($indexes, 'indexname');
        foreach ($expectedIndexes as $index) {
            if (! in_array($index, $indexNames, true)) {
                $errors[] = 'indeks '.$index.' yoxdur';
            }
        }

        return $errors;
    }
}
