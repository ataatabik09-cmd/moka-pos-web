<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use Illuminate\Http\Request;

class PaymentController extends Controller
{
    public function index(Request $request)
    {
        $query = Payment::with(['user', 'krs'])->latest();

        if ($request->user()->role !== 'admin') {
            $query->where('user_id', $request->user()->id);
        }

        return response()->json($query->get());
    }

    public function pay(Request $request, $id)
    {
        $payment = Payment::findOrFail($id);

        if ($request->user()->role !== 'admin' && $payment->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Akses ditolak.'], 403);
        }

        $validated = $request->validate([
            'payment_method' => 'nullable|string|max:100',
        ]);

        $payment->update([
            'status' => 'Lunas',
            'payment_method' => $validated['payment_method'] ?? $payment->payment_method,
            'paid_at' => now(),
        ]);

        return response()->json($payment->load(['user', 'krs']));
    }
}