<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class StudyNote extends Model
{
    protected $table = 'study_notes';

    protected $fillable = [
        'title',
        'description',
        'category',
        'exam_ids',
        'difficulty',
        'pages',
        'file_path',
        'file_url',
        'color',
        'chapters',
    ];

    protected $casts = [
        'difficulty' => 'integer',
        'pages' => 'integer',
        'chapters' => 'array',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    protected $appends = [
        'slug',
        'applicable_exams',
    ];

    public function getFileUrlAttribute(mixed $value): ?string
    {
        if (! $value) {
            return null;
        }

        if (Str::startsWith($value, ['http://', 'https://', '//'])) {
            return $value;
        }

        return url($value);
    }

    public function getSlugAttribute(): string
    {
        return Str::slug($this->title ?? (string) $this->id);
    }

    public function getApplicableExamsAttribute(): array
    {
        if (! $this->exam_ids) {
            return [];
        }

        if ($this->exam_ids === 'all') {
            return ['all'];
        }

        return array_values(array_filter(array_map('trim', explode(',', $this->exam_ids))));
    }
}
