# Prompt: Ajouter une Nouvelle API Météo

## Contexte
Tu travailles sur un scanner Polymarket qui détecte les opportunités de trading sur les marchés météo. L'objectif est d'ajouter une nouvelle source de données météo pour améliorer la précision des prévisions.

## Instructions

1. **Avant de coder**, lis le skill weather-apis :
   ```
   view .claude/skills/weather-apis/SKILL.md
   ```

2. **Analyse l'API existante** dans `src/services/openmeteo.js` pour comprendre le pattern.

3. **Pour ajouter une nouvelle API** :
   - Créer un nouveau fichier `src/services/{api-name}.js`
   - Suivre la même structure que openmeteo.js
   - Retourner les données dans le format standardisé :
   ```javascript
   {
     date: 'YYYY-MM-DD',
     tempMax: number,      // Dans l'unité native de la ville
     tempMaxC: number,     // Toujours en Celsius
     unit: 'F' | 'C',
     models: [...],        // Détails par modèle si dispo
     ensemble: {           // Stats si multi-modèle
       mean, median, min, max, stdDev, agreement
     }
   }
   ```

4. **Intégrer dans useMarkets.js** :
   - Ajouter l'import
   - Ajouter au fallback chain si c'est un backup
   - Ou combiner avec les sources existantes

5. **Mettre à jour les références** :
   - Ajouter à `.claude/skills/weather-apis/references/api-reference.md`
   - Mettre à jour le CLAUDE.md si c'est une source majeure

## Checklist
- [ ] Format de réponse standardisé
- [ ] Gestion des erreurs
- [ ] Conversion °F/°C correcte
- [ ] Rate limiting respecté
- [ ] Cache si approprié
- [ ] Tests avec différentes villes

## APIs Recommandées à Ajouter

### Priorité 1 : NWS (USA, gratuit)
- Très précis pour les USA
- Pas de clé API requise
- Voir skill weather-apis pour la config

### Priorité 2 : Tomorrow.io (global, freemium)
- Hyperlocal
- 500 req/jour gratuit
- Nécessite clé API

### Priorité 3 : Visual Crossing (global, freemium)
- 1000 req/jour gratuit
- Bon historique
