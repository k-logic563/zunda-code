// JavaScript: compare keywords, constants, functions, properties, and template strings.
const settings = { name: 'Zunda Dark', scale: 2, enabled: true };

class PreviewCard {
  constructor(title) {
    this.title = title;
  }

  label(count = 1) {
    return `${this.title}: ${count * settings.scale}`;
  }
}

function formatCard(card) {
  return card?.label(3) ?? 'No card';
}

const card = new PreviewCard(settings.name);
const visible = settings.enabled && formatCard(card).length > 0;
