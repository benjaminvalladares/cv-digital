<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CursoController;
use App\Http\Controllers\Api\ExperienciaController;
use App\Http\Controllers\Api\FormacionController;
use App\Http\Controllers\Api\HabilidadController;
use App\Http\Controllers\Api\PerfilController;
use App\Http\Controllers\Api\ProyectoController;
use Illuminate\Support\Facades\Route;

// Recursos del currículum (cada uno con CRUD)
$recursos = [
    'formaciones'  => FormacionController::class,
    'cursos'       => CursoController::class,
    'habilidades'  => HabilidadController::class,
    'experiencias' => ExperienciaController::class,
    'proyectos'    => ProyectoController::class,
];

/* ---------- Rutas públicas ---------- */
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1');
Route::get('/perfiles', [PerfilController::class, 'index']);
Route::get('/perfiles/{id}', [PerfilController::class, 'show'])->whereNumber('id');

foreach ($recursos as $ruta => $controlador) {
    Route::get("/$ruta", [$controlador, 'index']);
    Route::get("/$ruta/{id}", [$controlador, 'show'])->whereNumber('id');
}

/* ---------- Rutas protegidas con JWT ---------- */
Route::middleware('jwt')->group(function () use ($recursos) {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    Route::put('/perfiles/{id}', [PerfilController::class, 'update'])->whereNumber('id');
    Route::post('/perfiles/{id}/foto', [PerfilController::class, 'foto'])->whereNumber('id');

    foreach ($recursos as $ruta => $controlador) {
        Route::post("/$ruta", [$controlador, 'store']);
        Route::put("/$ruta/{id}", [$controlador, 'update'])->whereNumber('id');
        Route::delete("/$ruta/{id}", [$controlador, 'destroy'])->whereNumber('id');
    }
});
