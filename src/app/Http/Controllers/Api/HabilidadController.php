<?php

namespace App\Http\Controllers\Api;

use App\Models\Habilidad;

class HabilidadController extends RecursoController
{
    protected string $modelo = Habilidad::class;

    protected string $relacion = 'habilidades';

    protected function reglas(): array
    {
        return [
            'nombre' => 'required|string|max:100',
            'nivel' => 'nullable|in:Básico,Intermedio,Avanzado',
        ];
    }
}
