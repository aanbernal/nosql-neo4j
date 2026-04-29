# NBA Stats — Neo4j API

API-only backend (Next.js Route Handlers) sobre Neo4j. Sin frontend: úsalo desde Postman, curl, o cualquier cliente HTTP.

## Requisitos
- Node.js 18+
- Una instancia de Neo4j corriendo en red local o remota

## Instalación
```bash
git clone <URL_DEL_REPO>
cd nosql-neo4j
npm install
```

## Configurar `.env.local`

### Git Bash
```bash
cp .env.example .env.local
```

### Windows PowerShell
```powershell
Copy-Item .env.example .env.local
```

### Windows CMD
```cmd
copy .env.example .env.local
```

Variables:
```
NEO4J_URI=bolt://localhost:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=tu_password
```

## Cargar datos
El seed se ejecuta **automáticamente** al arrancar el server. El archivo `src/instrumentation.ts` (hook oficial de Next.js que corre una vez al iniciar) revisa si la base de datos está vacía y, si lo está, ejecuta `seed/seed.cypher`.

> El seed crea 12 jugadores, 6 equipos, 7 entrenadores y todas sus relaciones (`TEAMMATES`, `PLAYS_FOR`, `COACHES`, `COACHES_FOR`, `PLAYED_AGAINST`).

## Ejecutar
```bash
npm run dev
```

El server queda escuchando en `http://localhost:3000` y solo expone rutas bajo `/api/*`.

## Estructura del proyecto
- `src/app/api/` — Route Handlers que ejecutan consultas Cypher contra Neo4j y devuelven JSON.
- `src/lib/neo4j.ts` — singleton del driver, helper `runQuery()` y `toPlain()` para convertir nodos/Integer de Neo4j a JSON plano.
- `src/types/nba.ts` — interfaces TypeScript del dominio (`Player`, `Team`, `Coach`, `GameLog`, etc.).
- `seed/seed.cypher` — bloque `CREATE` con todos los nodos y relaciones de ejemplo.

## Endpoints

Todas las rutas devuelven y aceptan `application/json`.

### Jugadores
- `GET    /api/players` — lista todos los jugadores.
- `POST   /api/players` — crea un jugador nuevo.
- `GET    /api/players/[name]` — obtiene un jugador por nombre.
- `PUT    /api/players/[name]` — actualiza propiedades de un jugador.
- `DELETE /api/players/[name]` — elimina un jugador y sus relaciones.
- `GET    /api/players/[name]/teammates` — compañeros directos.
- `POST   /api/players/[name]/teammates` — body `{ "teammate": "<name>" }`.
- `DELETE /api/players/[name]/teammates` — body `{ "teammate": "<name>" }` (rompe relación en ambos sentidos).
- `GET    /api/players/[name]/team` — equipo y salario.
- `POST   /api/players/[name]/team` — body `{ "team": "<name>", "salary": <number> }`.
- `DELETE /api/players/[name]/team` — desvincula al jugador de su equipo.
- `GET    /api/players/[name]/coach` — entrenador asignado.
- `POST   /api/players/[name]/coach` — body `{ "coach": "<name>" }`.
- `DELETE /api/players/[name]/coach` — desvincula al jugador de su entrenador.
- `GET    /api/players/[name]/games` — historial de partidos.
- `POST   /api/players/[name]/games` — body `{ opponent, minutes, points, assists, rebounds, turnovers }`.
- `DELETE /api/players/[name]/games` — elimina todos los partidos del jugador. Acepta `?opponent=<name>` para borrar solo los disputados contra ese equipo.

### Equipos
- `GET    /api/teams` — lista todos los equipos.
- `POST   /api/teams` — body `{ "name": "<name>" }`.
- `DELETE /api/teams/[name]` — elimina un equipo y sus relaciones.
- `GET    /api/teams/[name]/players` — plantilla con salarios.
- `GET    /api/teams/[name]/coach` — entrenador del equipo.
- `POST   /api/teams/[name]/coach` — body `{ "coach": "<name>" }`.
- `DELETE /api/teams/[name]/coach` — desvincula al entrenador del equipo.
- `GET    /api/teams/[name]/top-scorer` — máximo anotador del equipo.

### Entrenadores
- `GET    /api/coaches` — lista todos los entrenadores.
- `POST   /api/coaches` — body `{ "name": "<name>" }`.
- `DELETE /api/coaches/[name]` — elimina un entrenador y sus relaciones.
- `GET    /api/coaches/[name]/players` — jugadores que dirige.
- `GET    /api/coaches/[name]/team` — equipo que dirige.

### Estadísticas
- `GET /api/stats/top-scorers` — top 5 anotadores promedio.
- `GET /api/stats/highest-salary` — top 10 salarios más altos.
- `GET /api/stats/team-salary/[name]` — nómina total de un equipo.

