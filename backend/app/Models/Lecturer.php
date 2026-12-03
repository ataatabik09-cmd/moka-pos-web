<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Lecturer extends Model
{
    protected $fillable = ['prodi_id', 'nidn', 'name', 'email'];

    public function prodi()
    {
        return $this->belongsTo(Prodi::class);
    }

    public function courses()
    {
        return $this->hasMany(Course::class);
    }
}