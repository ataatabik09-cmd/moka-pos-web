<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class TransactionController extends Controller
{
    public function index(Request $request)
    {
        $query = Transaction::with(['user', 'items.product']);

        if ($request->filled('date')) {
            $query->whereDate('created_at', $request->date);
        }

        if ($request->filled('search')) {
            $query->where('invoice_number', 'like', '%' . $request->search . '%');
        }

        $transactions = $query->latest()->get();

        return response()->json([
            'data' => $transactions,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
            'pay_amount' => 'required|integer|min:0',
            'payment_method' => 'nullable|string|in:cash,qris,debit',
        ]);

        try {
            $transaction = DB::transaction(function () use ($request, $validated) {
                $totalAmount = 0;
                $itemsData = [];

                foreach ($validated['items'] as $item) {
                    $product = Product::lockForUpdate()->findOrFail($item['product_id']);

                    if ($product->stock < $item['quantity']) {
                        throw ValidationException::withMessages([
                            'items' => ["Stok produk '{$product->name}' tidak mencukupi (tersisa {$product->stock})."],
                        ]);
                    }

                    $subtotal = $product->price * $item['quantity'];
                    $totalAmount += $subtotal;

                    $itemsData[] = [
                        'product' => $product,
                        'quantity' => $item['quantity'],
                        'price' => $product->price,
                        'subtotal' => $subtotal,
                    ];
                }

                if ($validated['pay_amount'] < $totalAmount) {
                    throw ValidationException::withMessages([
                        'pay_amount' => ['Nominal pembayaran kurang dari total belanja.'],
                    ]);
                }

                $invoiceNumber = 'INV-' . now()->format('Ymd') . '-' . strtoupper(Str::random(5));

                $transaction = Transaction::create([
                    'user_id' => $request->user()->id,
                    'invoice_number' => $invoiceNumber,
                    'total_amount' => $totalAmount,
                    'pay_amount' => $validated['pay_amount'],
                    'change_amount' => $validated['pay_amount'] - $totalAmount,
                    'payment_method' => $validated['payment_method'] ?? 'cash',
                ]);

                foreach ($itemsData as $data) {
                    $transaction->items()->create([
                        'product_id' => $data['product']->id,
                        'quantity' => $data['quantity'],
                        'price' => $data['price'],
                        'subtotal' => $data['subtotal'],
                    ]);

                    $data['product']->decrement('stock', $data['quantity']);
                }

                return $transaction->load(['user', 'items.product']);
            });

            return response()->json([
                'message' => 'Transaksi berhasil diproses',
                'data' => $transaction,
            ], 201);
        } catch (ValidationException $e) {
            return response()->json([
                'message' => 'Validasi transaksi gagal',
                'errors' => $e->errors(),
            ], 422);
        }
    }

    public function show(Transaction $transaction)
    {
        return response()->json([
            'data' => $transaction->load(['user', 'items.product']),
        ]);
    }
}