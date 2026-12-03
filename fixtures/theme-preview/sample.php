<?php
// PHP: inspect class, interface, parameter, property, string, and operator colors.
interface ThemeItem {
    public function label(): string;
}

final class PreviewItem implements ThemeItem {
    public function __construct(private string $name, private int $count = 2) {}

    public function label(): string {
        return $this->name . ': ' . ($this->count + 1);
    }
}

function describe(?ThemeItem $item): string {
    return $item?->label() ?? 'No item';
}

$sample = new PreviewItem('Zunda Dark');
$visible = describe($sample) !== '';
