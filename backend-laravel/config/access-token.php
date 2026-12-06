<?php

return [
    'secret' => env('JWT_SECRET'),
    'issuer' => 'mini-onlayn-magaza',
    'audience' => 'mini-onlayn-magaza-api',
    'lifetime' => 3600,
];
