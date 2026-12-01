<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Course extends Model
{
    protected $fillable = [
        'semester_id',
        'code',
        'name',
        'sks',
        'quota',
        'lecturer',
        'schedule',
    ];

    public function semester()
    {
        return $this->belongsTo(Semester::class);
    }
}