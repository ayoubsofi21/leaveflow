<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class AdminController extends Controller
{
    public function users(): JsonResponse
    {
        return response()->json([
            'data' => User::with('department')->with('roles')->orderBy('last_name')->get(),
        ]);
    }

    public function roles(): JsonResponse
    {
        return response()->json(['data' => Role::with('permissions')->orderBy('name')->get()]);
    }

    public function permissions(): JsonResponse
    {
        return response()->json(['data' => Permission::orderBy('name')->get()]);
    }

    public function updateUser(Request $request, User $user): JsonResponse
    {
        $data = $request->validate([
            'department_id' => ['nullable', 'exists:departments,id'],
            'manager_id' => [
                'nullable',
                'exists:users,id',
                Rule::notIn([$user->id]),
            ],
            'position' => ['nullable', 'string', 'max:150'],
            'role' => ['required', 'exists:roles,name'],
        ]);

        $user->update([
            'department_id' => $data['department_id'] ?? null,
            'manager_id' => $data['manager_id'] ?? null,
            'position' => $data['position'] ?? null,
        ]);
        $user->syncRoles([$data['role']]);

        return response()->json([
            'message' => 'Utilisateur mis à jour avec succès.',
            'data' => $user->fresh(['department', 'roles']),
        ]);
    }
}
