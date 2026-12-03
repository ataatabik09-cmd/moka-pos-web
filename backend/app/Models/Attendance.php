<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Attendance extends Model
{
    protected $fillable = [
        'krs_item_id',
        'meeting_number',
        'meeting_date',
        'status',
        'is_open',
        'attended_at',
        'notes',
    ];

    protected $casts = [
        'is_open' => 'boolean',
        'attended_at' => 'datetime',
    ];

    public function krsItem()
    {
        return $this->belongsTo(KrsItem::class);
    }
}