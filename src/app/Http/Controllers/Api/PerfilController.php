<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Perfil;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PerfilController extends Controller
{
    /** GET /api/perfiles — listado público */
    public function index(): JsonResponse
    {
        $perfiles = Perfil::orderBy('id')
            ->get(['id', 'nombre_completo', 'titulo', 'descripcion', 'foto']);

        return response()->json(['data' => $perfiles]);
    }

    /** GET /api/perfiles/{id} — perfil completo con todo su currículum */
    public function show(int $id): JsonResponse
    {
        $perfil = Perfil::with(['formaciones', 'cursos', 'habilidades', 'experiencias', 'proyectos'])
            ->findOrFail($id);

        return response()->json(['data' => $perfil]);
    }

    /** PUT /api/perfiles/{id} — solo el dueño puede actualizar */
    public function update(Request $request, int $id): JsonResponse
    {
        $perfil = $this->propio($request, $id);

        $datos = $request->validate([
            'nombre_completo' => 'required|string|max:150',
            'titulo' => 'nullable|string|max:150',
            'descripcion' => 'nullable|string|max:2000',
        ]);

        $perfil->update($datos);

        return response()->json(['message' => 'Perfil actualizado', 'data' => $perfil]);
    }

    /** POST /api/perfiles/{id}/foto — sube la fotografía del perfil */
    public function foto(Request $request, int $id): JsonResponse
    {
        $perfil = $this->propio($request, $id);

        $request->validate([
            'foto' => 'required|image|mimes:jpg,jpeg,png,webp|max:2048',
        ]);

        $archivo = $request->file('foto');
        $nombre = 'perfil_'.$perfil->id.'_'.time().'.'.$archivo->extension();
        $archivo->move(public_path('uploads'), $nombre);

        $perfil->update(['foto' => '/uploads/'.$nombre]);

        return response()->json(['message' => 'Foto actualizada', 'data' => $perfil]);
    }

    /** Validación de propiedad en el Back-End: el perfil debe pertenecer al usuario del token */
    private function propio(Request $request, int $id): Perfil
    {
        $perfil = Perfil::findOrFail($id);
        abort_if((int) $perfil->user_id !== (int) $request->user()->id, 403, 'No puedes modificar el perfil de otro integrante');

        return $perfil;
    }
}
