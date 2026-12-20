<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * CRUD genérico para los elementos del currículum (cursos, habilidades, etc.).
 * Cada controlador hijo define su modelo, la relación en Perfil y sus reglas de validación.
 */
abstract class RecursoController extends Controller
{
    /** Clase del modelo Eloquent */
    protected string $modelo;

    /** Nombre de la relación en el modelo Perfil (hasMany) */
    protected string $relacion;

    /** Reglas de validación de entrada */
    abstract protected function reglas(): array;

    /** GET — público. Filtro opcional: ?perfil_id=1 */
    public function index(Request $request): JsonResponse
    {
        $consulta = ($this->modelo)::query();

        if ($request->filled('perfil_id')) {
            $consulta->where('perfil_id', $request->input('perfil_id'));
        }

        return response()->json(['data' => $consulta->get()]);
    }

    public function show(int $id): JsonResponse
    {
        return response()->json(['data' => ($this->modelo)::findOrFail($id)]);
    }

    /** POST — se crea siempre dentro del perfil del usuario autenticado */
    public function store(Request $request): JsonResponse
    {
        $datos = $request->validate($this->reglas());

        $item = $request->user()->perfil->{$this->relacion}()->create($datos);

        return response()->json(['message' => 'Creado correctamente', 'data' => $item], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $item = $this->propio($request, $id);
        $item->update($request->validate($this->reglas()));

        return response()->json(['message' => 'Actualizado correctamente', 'data' => $item]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $this->propio($request, $id)->delete();

        return response()->json(['message' => 'Eliminado correctamente']);
    }

    /** Valida que el registro pertenezca al perfil del usuario autenticado */
    private function propio(Request $request, int $id)
    {
        $item = ($this->modelo)::findOrFail($id);
        abort_if(
            (int) $item->perfil_id !== (int) $request->user()->perfil->id,
            403,
            'No tienes permiso para modificar información de otro integrante'
        );

        return $item;
    }
}
