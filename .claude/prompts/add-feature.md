# Prompt: Ajouter une Nouvelle Fonctionnalité

## Contexte
Tu travailles sur le scanner Polymarket Weather. L'utilisateur veut ajouter une nouvelle fonctionnalité.

## Instructions

1. **D'abord, consulte le skill brainstorm** pour vérifier si la feature est priorisée :
   ```
   view .claude/skills/brainstorm/SKILL.md
   ```

2. **Évalue la feature** selon la matrice :
   - Impact sur l'utilisateur (HIGH/MEDIUM/LOW)
   - Effort de développement (HIGH/MEDIUM/LOW)
   - Dépendances (nouvelles APIs ? Nouveaux packages ?)

3. **Si la feature implique du design**, consulte aussi :
   ```
   view .claude/skills/interface-design/SKILL.md
   ```

4. **Si la feature touche la logique de trading**, consulte :
   ```
   view .claude/skills/trading-edge/SKILL.md
   ```

## Workflow Type pour une Feature

### 1. Planification (avant de coder)
```markdown
## Feature: [Nom]
### Impact: HIGH/MEDIUM/LOW
### Effort: HIGH/MEDIUM/LOW
### Dépendances: [Liste]
### Fichiers à modifier:
- src/...
- src/...
### Nouveaux fichiers:
- src/...
```

### 2. Implémentation
- Commencer par le plus petit MVP testable
- Utiliser les patterns existants (hooks, services, components)
- Pas de nouveau package sauf si vraiment nécessaire

### 3. Validation
- Tester avec des données réelles
- Vérifier le responsive (mobile)
- Vérifier les états (loading, empty, error)

## Features Pré-Approuvées (Phase 2)

Ces features sont validées et prêtes à être implémentées :

### Alertes In-App
```javascript
// Ajouter dans Dashboard.jsx
const [alerts, setAlerts] = useState([]);
useEffect(() => {
  const strongBuys = markets.filter(m => m.analysis?.edge > 0.25);
  if (strongBuys.length > 0) {
    setAlerts(prev => [...prev, {
      type: 'STRONG_BUY',
      count: strongBuys.length,
      time: new Date()
    }]);
  }
}, [markets]);
```

### Filtres Avancés
```javascript
// Nouveau hook: useFilters.js
export function useFilters(markets) {
  const [filters, setFilters] = useState({
    minEdge: 0.05,
    minVolume: 1000,
    maxDaysAhead: 7,
    cities: [], // vide = toutes
    signals: ['STRONG_BUY', 'BUY', 'WATCH']
  });
  
  const filtered = useMemo(() => {
    return markets.filter(m => 
      m.analysis?.edge >= filters.minEdge &&
      m.normalized?.volume >= filters.minVolume &&
      m.daysAhead <= filters.maxDaysAhead
    );
  }, [markets, filters]);
  
  return { filtered, filters, setFilters };
}
```

### Export CSV
```javascript
// Nouveau util: export.js
export function exportToCSV(markets) {
  const headers = ['City', 'Date', 'Bracket', 'Price', 'Prediction', 'Edge', 'Signal'];
  const rows = markets.map(m => [
    m.city.name,
    m.targetDate.toISOString().split('T')[0],
    m.analysis.bracket,
    m.analysis.marketPrice,
    m.analysis.predictedTemp,
    m.analysis.edge,
    m.analysis.signal.label
  ]);
  
  const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `weather-scanner-${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
}
```

### Prévisions Horaires (J+0/J+1)
```javascript
// Modifier openmeteo.js pour ajouter hourly
const params = new URLSearchParams({
  // ... existing params
  hourly: 'temperature_2m',
  forecast_hours: 48
});

// Nouveau composant: HourlyChart.jsx
export function HourlyChart({ hourlyData, bracket }) {
  // Afficher un graphique avec la zone du bracket highlightée
  return (
    <div className="hourly-chart">
      {/* Chart.js ou Recharts */}
    </div>
  );
}
```

## Checklist Feature

- [ ] La feature améliore l'expérience utilisateur
- [ ] Elle ne casse pas les fonctionnalités existantes
- [ ] Les états loading/error/empty sont gérés
- [ ] Le code suit les conventions du projet
- [ ] La documentation est mise à jour si nécessaire
