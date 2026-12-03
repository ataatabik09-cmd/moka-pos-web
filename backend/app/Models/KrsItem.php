<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class KrsItem extends Model
{
    protected $fillable = [
        'krs_id',
        'course_id',
        'sks',
        'grade',
    ];

    public function krs()
    {
        return $this->belongsTo(Krs::class);
    }

    public function course()
    {
        return $this->belongsTo(Course::class);
    }

    public function attendances()
    {
        return $this->hasMany(Attendance::class)->orderBy('meeting_number');
    }
}