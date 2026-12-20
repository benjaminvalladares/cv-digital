<?php

namespace Database\Seeders;

use App\Models\Perfil;
use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Crea la cuenta inicial (no hay registro público) con sus datos.
 * Es idempotente: al reiniciar contenedores no duplica ni pisa lo que ya editaron.
 */
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $integrantes = [
            [
                'name' => 'Benjamin Alejandro Valladares Briceño',
                'email' => 'benjavalbri@gmail.com',
                'titulo' => 'Estudiante universitario',
                'descripcion' => 'Estudiante de la Universidad de Playa Ancha. Me esfuerzo por dar lo mejor de mí en cada trabajo y estoy aprendiendo desarrollo web con proyectos reales.',
                'formaciones' => [
                    ['titulo' => 'Estudiante universitario', 'institucion' => 'Universidad de Playa Ancha', 'anio_inicio' => 2025, 'anio_fin' => null],
                ],
                'cursos' => [],
                'habilidades' => [
                    ['nombre' => 'HTML y CSS', 'nivel' => 'Intermedio'],
                    ['nombre' => 'JavaScript', 'nivel' => 'Intermedio'],
                    ['nombre' => 'PHP', 'nivel' => 'Intermedio'],
                    ['nombre' => 'Laravel', 'nivel' => 'Intermedio'],
                    ['nombre' => 'SQL', 'nivel' => 'Intermedio'],
                ],
                'experiencias' => [],
                'proyectos' => [
                    [
                        'titulo' => 'Plataforma de CV digital',
                        'descripcion' => 'Proyecto final de Programación Web: portafolio centralizado del equipo con API REST y autenticación JWT.',
                        'tecnologias' => 'Laravel, JWT, SQLite, Docker, JavaScript',
                    ],
                    [
                        'titulo' => 'Trabajos académicos universitarios',
                        'descripcion' => 'Proyectos y trabajos desarrollados durante la carrera en la Universidad de Playa Ancha.',
                        'tecnologias' => null,
                    ],
                ],
            ],
        ];

        foreach ($integrantes as $i) {
            $user = User::firstOrCreate(
                ['email' => $i['email']],
                ['name' => $i['name'], 'password' => 'Password123!'] // se guarda con hash
            );

            $perfil = Perfil::firstOrCreate(
                ['user_id' => $user->id],
                [
                    'nombre_completo' => $i['name'],
                    'titulo' => $i['titulo'],
                    'descripcion' => $i['descripcion'],
                ]
            );

            // Datos iniciales solo la primera vez
            if ($perfil->wasRecentlyCreated) {
                $perfil->formaciones()->createMany($i['formaciones']);
                $perfil->cursos()->createMany($i['cursos']);
                $perfil->habilidades()->createMany($i['habilidades']);
                $perfil->experiencias()->createMany($i['experiencias']);
                $perfil->proyectos()->createMany($i['proyectos']);
            }
        }
    }

}
