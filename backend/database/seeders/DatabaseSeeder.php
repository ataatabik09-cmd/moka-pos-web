<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Buat Akun Admin & Kasir
        User::create([
            'name' => 'Admin Moka',
            'email' => 'admin@mokapos.test',
            'password' => Hash::make('password123'),
            'role' => 'admin',
        ]);

        User::create([
            'name' => 'Kasir 1',
            'email' => 'kasir@mokapos.test',
            'password' => Hash::make('password123'),
            'role' => 'kasir',
        ]);

        // 2. Buat Kategori Contoh
        $coffee = Category::create(['name' => 'Coffee']);
        $nonCoffee = Category::create(['name' => 'Non-Coffee']);
        $food = Category::create(['name' => 'Makanan & Snack']);

        // 3. Buat Produk Contoh
        $products = [
            [
                'category_id' => $coffee->id,
                'name' => 'Es Kopi Susu Gula Aren',
                'price' => 22000,
                'stock' => 50,
            ],
            [
                'category_id' => $coffee->id,
                'name' => 'Americano Iced',
                'price' => 18000,
                'stock' => 40,
            ],
            [
                'category_id' => $coffee->id,
                'name' => 'Caffe Latte',
                'price' => 24000,
                'stock' => 35,
            ],
            [
                'category_id' => $nonCoffee->id,
                'name' => 'Matcha Latte Iced',
                'price' => 25000,
                'stock' => 30,
            ],
            [
                'category_id' => $nonCoffee->id,
                'name' => 'Lychee Tea',
                'price' => 18000,
                'stock' => 45,
            ],
            [
                'category_id' => $food->id,
                'name' => 'Croissant Butter',
                'price' => 20000,
                'stock' => 20,
            ],
            [
                'category_id' => $food->id,
                'name' => 'French Fries',
                'price' => 17000,
                'stock' => 25,
            ],
        ];

        foreach ($products as $product) {
            Product::create($product);
        }
    }
}