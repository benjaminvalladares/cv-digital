<?php

namespace App\Http\Controllers\Api;

use App\Models\Proyecto;

class ProyectoController extends RecursoController
{
    protected string $modelo = Proyecto::class;

    protected string $relacion = 'proyectos';

    protected function reglas(): array
    {
        return [
            'titulo' => 'required|string|max:150',
            'descripcion' => 'nullable|string|max:2000',
            'url' => 'nullable|url|max:255',
            'tecnologias' => 'nullable|string|max:255',
        ];
    }
}
