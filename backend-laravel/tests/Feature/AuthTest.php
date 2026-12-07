<?php

namespace Tests\Feature;

use App\Auth\AccessToken;
use App\Auth\ScryptPassword;
use App\Models\User;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Tests\TestCase;

class AuthTest extends TestCase
{
    private string $password;

    protected function setUp(): void
    {
        parent::setUp();
        $this->assertSame('127.0.0.1', config('database.connections.pgsql.host'));
        $this->assertSame('mini_store_laravel_test', DB::selectOne('select current_database()')->current_database);
        DB::beginTransaction();

        config()->set('access-token.secret', getenv('AUTH_TEST_JWT_SECRET') ?: bin2hex(random_bytes(32)));
        $this->password = bin2hex(random_bytes(12));
        Route::middleware('api.auth')->get('/_test/auth', fn () => response()->json(['ok' => true]));
        Route::middleware(['api.auth', 'api.admin'])->get('/_test/admin', fn () => response()->json(['ok' => true]));
    }

    protected function tearDown(): void
    {
        DB::rollBack();
        parent::tearDown();
    }

    private function register(): array
    {
        return $this->postJson('/api/auth/register', [
            'name' => '  Test User  ',
            'email' => '  TEST@EXAMPLE.COM  ',
            'password' => $this->password,
            'role' => 'ADMIN',
        ])->assertCreated()->json('user');
    }

    public function test_register_duplicate_and_validation(): void
    {
        $user = $this->register();
        $this->assertSame('Test User', $user['name']);
        $this->assertSame('test@example.com', $user['email']);
        $this->assertSame('USER', $user['role']);
        $this->assertArrayNotHasKey('passwordHash', $user);
        $this->assertTrue(ScryptPassword::verify($this->password, User::findOrFail($user['id'])->passwordHash));

        $this->postJson('/api/auth/register', [
            'name' => 'Again', 'email' => 'TEST@EXAMPLE.COM', 'password' => $this->password,
        ])->assertStatus(409)->assertExactJson(['message' => 'Bu email artıq qeydiyyatdan keçib.']);
        $this->postJson('/api/auth/register', [
            'name' => '', 'email' => 'bad', 'password' => 'short',
        ])->assertStatus(400)->assertExactJson(['message' => 'Ad 1–100 simvol olmalıdır.']);
    }

    public function test_registration_rejects_whitespace_without_trimming_password(): void
    {
        foreach ([
            " Leading123!", "Middle 123!", "Trailing123! ",
            "Tab\tPass123!", "Line\nPass123!",
        ] as $password) {
            $this->postJson('/api/auth/register', [
                'name' => 'Whitespace', 'email' => 'space-'.bin2hex(random_bytes(5)).'@example.com',
                'password' => $password,
            ])->assertStatus(400)->assertExactJson(['message' => 'Şifrədə boşluq ola bilməz']);
        }

        $this->postJson('/api/auth/register', [
            'name' => 'No whitespace', 'email' => 'plain-'.bin2hex(random_bytes(5)).'@example.com',
            'password' => 'NoSpaces123!',
        ])->assertCreated();
    }

    public function test_login_and_token_claims(): void
    {
        $user = $this->register();
        $login = $this->postJson('/api/auth/login', [
            'email' => ' TEST@EXAMPLE.COM ', 'password' => $this->password,
        ])->assertOk();
        $this->assertStringContainsString('no-store', $login->headers->get('Cache-Control'));
        $this->assertSame($user, $login->json('user'));
        $this->assertArrayNotHasKey('passwordHash', $login->json('user'));

        $claims = JWT::decode($login->json('token'), new Key(config('access-token.secret'), 'HS256'));
        $this->assertSame($user['id'], $claims->sub);
        $this->assertSame('mini-onlayn-magaza', $claims->iss);
        $this->assertSame('mini-onlayn-magaza-api', $claims->aud);
        $this->assertSame(3600, $claims->exp - $claims->iat);

        $this->postJson('/api/auth/login', [
            'email' => 'test@example.com', 'password' => 'wrong-password',
        ])->assertStatus(401)->assertExactJson(['message' => 'Email və ya şifrə yanlışdır.']);
        $this->postJson('/api/auth/login', [
            'email' => 'missing@example.com', 'password' => $this->password,
        ])->assertStatus(401);
    }

    public function test_bearer_and_database_role_checks(): void
    {
        $user = $this->register();
        $token = AccessToken::sign($user['id']);
        $this->getJson('/_test/auth')->assertStatus(401)->assertHeader('WWW-Authenticate', 'Bearer');
        $this->withToken('invalid')->getJson('/_test/auth')->assertStatus(401);

        $expired = JWT::encode([
            'sub' => $user['id'], 'iss' => 'mini-onlayn-magaza',
            'aud' => 'mini-onlayn-magaza-api', 'iat' => time() - 7200,
            'exp' => time() - 3600,
        ], config('access-token.secret'), 'HS256');
        $this->withToken($expired)->getJson('/_test/auth')->assertStatus(401);

        $this->withToken($token)->getJson('/_test/auth')->assertOk();
        $this->withToken($token)->getJson('/_test/admin')
            ->assertStatus(403)
            ->assertExactJson(['message' => 'Bu əməliyyat üçün ADMIN rolu tələb olunur.']);

        DB::table('User')->where('id', $user['id'])->update(['role' => 'ADMIN']);
        $this->withToken($token)->getJson('/_test/admin')->assertOk();
    }

    public function test_express_token_is_accepted_by_test_only_route(): void
    {
        $token = getenv('EXPRESS_TEST_TOKEN');
        if (! $token) {
            $this->markTestSkipped('Cross-backend token yalnız müqayisə sınağında verilir.');
        }

        $this->withToken($token)->getJson('/_test/auth')->assertOk();
        $this->withToken($token)->getJson('/_test/admin')->assertStatus(403);
    }
}
