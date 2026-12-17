import React from 'react';
import { Screen, Text, Card } from '../../ui';
import { TERMS } from '../../content/terms';

export default function Terms() {
  const [title, ...paragraphs] = TERMS;
  return (
    <Screen title="תנאי שימוש" back>
      <Card>
        <Text variant="heading" style={{ marginBottom: 12 }}>{title}</Text>
        <Text tone="muted" style={{ gap: 12 }}>{paragraphs.join('\n\n')}</Text>
      </Card>
    </Screen>
  );
}
