# AI Route Risk Predictor for Autonomous Vehicles — Chikkaballapur

An academic mini-project web application focused on **Chikkaballapur, Karnataka**, comparing shortest-distance routes against risk-aware safer route alternatives using OpenStreetMap, OSRM, Dijkstra graph routing, and a transparent weighted risk scoring model.

---

## Risk Scoring Model (Rule-Based)

Each road segment and overall route evaluates normalized `0–100` risk inputs using:

```
Risk Score (R) = (0.30 × Pothole Risk) + (0.30 × Accident Risk) + (0.20 × Congestion Risk) + (0.20 × Weather Risk)
```

### Risk Classification Bands
- **0 – 30**: Low Risk
- **31 – 60**: Medium Risk
- **61 – 100**: High Risk

---

## Real vs. Simulated Data
- **Real Data**: OpenStreetMap map tiles, Project-OSRM live driving road geometries (when online), Browser GPS geolocation, and verified Chikkaballapur landmark coordinates.
- **Simulated Data**: Road hazard toggles (Potholes, Accident Hotspot, Traffic Congestion, Heavy Rain, Fog/Poor Visibility, Slippery Road, Road Obstacle, Road Closure) and baseline road-type risk weights. No trained machine learning model is claimed in this version.

---

## Running Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. To type-check and build:

```bash
npm run lint
npm run build
```
