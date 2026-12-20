<?php

namespace App\Http\Controllers\Api;

use App\Models\Curso;

class CursoController extends RecursoController
{
    protected string $modelo = Curso::class;

    protected string $relacion = 'cursos';

    protected function reglas(): array
    {
        return [
            'nombre' => 'required|string|max:150',
            'institucion' => 'nullable|string|max:150',
            'anio' => 'nullable|integer|min:1950|max:2100',
        ];
    }
}
