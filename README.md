# NBA Stats — Neo4j + Next.js

## Descripción
NEO4J con el repo de NBA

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


## Cargar datos
El seed se ejecuta **automáticamente** al arrancar el server. El archivo `src/instrumentation.ts` (hook oficial de Next.js que corre una vez al iniciar) revisa si la base de datos está vacía y, si lo está, ejecuta `seed/seed.cypher`.

> El seed crea 12 jugadores, 6 equipos, 7 entrenadores y todas sus relaciones (`TEAMMATES`, `PLAYS_FOR`, `COACHES`, `COACHES_FOR`, `PLAYED_AGAINST`).

## Ejecutar
```bash
npm run dev
```

## Estructura del proyecto
- `src/app/` — rutas de la aplicación (App Router de Next.js).
  - `src/app/api/` — Route Handlers que ejecutan consultas Cypher contra Neo4j y devuelven JSON.
  - `src/app/(páginas)/` — páginas server-side y un par de componentes client (`/players/new`, `/stats`).
- `src/lib/neo4j.ts` — singleton del driver y helper `runQuery()` que abre/cierra la sesión.
- `src/lib/api.ts` — cliente fetch tipado para llamar a las rutas `/api/*` desde el navegador.
- `src/types/nba.ts` — interfaces TypeScript del dominio (`Player`, `Team`, `Coach`, `GameLog`, etc.).
- `seed/seed.cypher` — bloque `CREATE` con todos los nodos y relaciones de ejemplo.

## Endpoints principales

### Jugadores
- `GET    /api/players` — lista todos los jugadores.
- `POST   /api/players` — crea un jugador nuevo.
- `GET    /api/players/[name]` — obtiene un jugador por nombre.
- `PUT    /api/players/[name]` — actualiza propiedades de un jugador.
- `DELETE /api/players/[name]` — elimina un jugador y sus relaciones.
- `GET    /api/players/[name]/teammates` — compañeros directos.
- `GET    /api/players/[name]/team` — equipo y salario.
- `GET    /api/players/[name]/coach` — entrenador asignado.
- `GET    /api/players/[name]/games` — historial de partidos del jugador.

### Equipos
- `GET /api/teams` — lista todos los equipos.
- `GET /api/teams/[name]/players` — plantilla con salarios.
- `GET /api/teams/[name]/coach` — entrenador del equipo.
- `GET /api/teams/[name]/top-scorer` — máximo anotador del equipo.

### Entrenadores
- `GET /api/coaches` — lista todos los entrenadores.
- `GET /api/coaches/[name]/players` — jugadores que dirige.
- `GET /api/coaches/[name]/team` — equipo que dirige.

### Estadísticas
- `GET /api/stats/top-scorers` — top 5 anotadores promedio.
- `GET /api/stats/highest-salary` — top 10 salarios más altos.
- `GET /api/stats/team-salary/[name]` — nómina total de un equipo.
