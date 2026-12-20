<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    /** POST /api/login — valida credenciales y entrega un JWT */
    public function login(Request $request): JsonResponse
    {
        $credenciales = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        if (! $token = auth('api')->attempt($credenciales)) {
            return response()->json(['message' => 'Credenciales inválidas'], 401);
        }

        return response()->json([
            'access_token' => $token,
            'token_type' => 'bearer',
            'expires_in' => auth('api')->factory()->getTTL() * 60, // segundos
            'user' => auth('api')->user()->load('perfil'),
        ]);
    }

    /** POST /api/logout — invalida el token (lista negra) */
    public function logout(): JsonResponse
    {
        auth('api')->logout();

        return response()->json(['message' => 'Sesión cerrada. El token fue invalidado.']);
    }

    /** GET /api/me — usuario autenticado */
    public function me(Request $request): JsonResponse
    {
        return response()->json(['data' => $request->user()->load('perfil')]);
    }
}
