import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Map as MapIcon,
  Crosshair,
  Loader2,
  Maximize2,
  Minimize2,
  Trophy,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import PanoramaViewer from './components/PanoramaViewer';
import MapController from './components/MapController';
import GameLeaderboard from '../../components/GameLeaderboard';
import { allLocations } from './data/locations';
import { trackEvent } from '../../utils/analytics';
import { getSavedPseudo, savePlayerPseudo } from '../../utils/playerIdentity';

const DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

const targetIcon = L.divIcon({
  className: 'custom-target-icon',
  html: '<div style="background-color: #6be140; width: 16px; height: 16px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 10px #6be140;"></div>',
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

const ROUNDS_PER_GAME = 5;

const PLAN_TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const PLAN_ATTRIBUTION = '&copy; OpenStreetMap contributors';
const SAT_TILE_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
const SAT_ATTRIBUTION = '&copy; Esri';

function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371e3;
  const p1 = (lat1 * Math.PI) / 180;
  const p2 = (lat2 * Math.PI) / 180;
  const dp = ((lat2 - lat1) * Math.PI) / 180;
  const dl = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dp / 2) * Math.sin(dp / 2) +
    Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) * Math.sin(dl / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

const shuffleArray = (array) => {
  const newArr = [...array];
  for (let i = newArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
  }
  return newArr;
};

export default function IutGuessr() {
  const [gameState, setGameState] = useState('MENU');
  const [pseudo, setPseudo] = useState(() => getSavedPseudo());
  const [bestScore, setBestScore] = useState(() =>
    parseInt(localStorage.getItem('iut_guessr_best') || '0', 10)
  );
  const [showMenuLeaderboard, setShowMenuLeaderboard] = useState(false);

  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [guessPosition, setGuessPosition] = useState(null);
  const [hasGuessed, setHasGuessed] = useState(false);
  const [roundDistance, setRoundDistance] = useState(0);
  const [roundScore, setRoundScore] = useState(0);
  const [gameLocations, setGameLocations] = useState([]);
  const [roundHistory, setRoundHistory] = useState([]);

  const [isSatellite, setIsSatellite] = useState(false);
  const [mapMode, setMapMode] = useState('auto'); // 'auto' | 'expanded' | 'collapsed'
  const [isMapHovered, setIsMapHovered] = useState(false);
  const [isPanoReady, setIsPanoReady] = useState(false);

  const isMapLarge = mapMode === 'expanded' || (mapMode === 'auto' && isMapHovered);

  const resetRound = useCallback(() => {
    setHasGuessed(false);
    setGuessPosition(null);
    setTimeLeft(30);
    setRoundDistance(0);
    setRoundScore(0);
    setIsPanoReady(false);
    setMapMode('auto');
    setIsMapHovered(false);
  }, []);

  const startSolo = useCallback(() => {
    const currentPseudo = pseudo.trim() || 'Joueur';
    setPseudo(currentPseudo);
    savePlayerPseudo(currentPseudo);
    trackEvent('game_start_iut_guessr', '/jeux/iut-guessr');

    const randomizedLocations = shuffleArray(allLocations);
    setGameLocations(randomizedLocations.slice(0, ROUNDS_PER_GAME));
    setRoundHistory([]);
    setGameState('PLAYING');
    setRound(1);
    setScore(0);
    resetRound();
  }, [pseudo, resetRound]);

  const handlePanoReady = useCallback(() => {
    setIsPanoReady(true);
  }, []);

  const handleValidation = useCallback(() => {
    const currentLocation = gameLocations[round - 1];
    if (!currentLocation) return;

    setHasGuessed(true);
    let pts = 0;

    if (guessPosition) {
      const dist = calculateDistance(
        guessPosition.lat,
        guessPosition.lng,
        currentLocation.lat,
        currentLocation.lng
      );
      setRoundDistance(Math.round(dist));

      if (dist <= 5) {
        pts = 5000;
      } else if (dist > 300) {
        pts = 0;
      } else {
        pts = Math.max(0, Math.round(5000 * (1 - dist / 300)));
      }
    } else {
      setRoundDistance('Temps écoulé');
    }

    setRoundScore(pts);
    setRoundHistory((prev) => [
      ...prev,
      {
        locationId: currentLocation.id,
        guessLat: guessPosition ? guessPosition.lat : null,
        guessLng: guessPosition ? guessPosition.lng : null,
      },
    ]);

    const newTotalScore = score + pts;
    setScore(newTotalScore);

    if (round === gameLocations.length) {
      if (newTotalScore > bestScore) {
        setBestScore(newTotalScore);
        localStorage.setItem('iut_guessr_best', newTotalScore.toString());
      }
    }

    setGameState('RESULT');
  }, [gameLocations, round, guessPosition, score, bestScore]);

  // Safety fallback so a slow network never soft-locks the round timer
  useEffect(() => {
    if (gameState !== 'PLAYING' || isPanoReady) return undefined;
    const fallbackId = setTimeout(() => {
      setIsPanoReady(true);
    }, 6000);
    return () => clearTimeout(fallbackId);
  }, [gameState, isPanoReady, round]);

  useEffect(() => {
    if (gameState !== 'PLAYING' || hasGuessed || !isPanoReady) return undefined;
    if (timeLeft > 0) {
      const timerId = setTimeout(() => setTimeLeft((prev) => prev - 1), 1000);
      return () => clearTimeout(timerId);
    }
    const expireId = setTimeout(() => {
      handleValidation();
    }, 0);
    return () => clearTimeout(expireId);
  }, [timeLeft, gameState, hasGuessed, isPanoReady, handleValidation]);

  const handleNext = () => {
    if (round < gameLocations.length) {
      setRound((prev) => prev + 1);
      resetRound();
      setGameState('PLAYING');
    } else {
      setGameState('END');
    }
  };

  const currentLocation = gameLocations[round - 1];
  const nextLocation = gameLocations[round] || null;

  return (
    <div className="fixed inset-0 z-[100] bg-[#0b0b0e] text-white flex flex-col items-center justify-center overflow-hidden font-sans select-none">
      <Link
        to="/jeux"
        className="absolute top-4 left-4 sm:top-6 sm:left-6 z-50 flex items-center gap-2 glass-card px-3.5 py-2 hover:border-accentPink/50 transition-colors"
      >
        <ArrowLeft size={16} /> <span className="font-mono text-xs sm:text-sm">Quitter</span>
      </Link>

      <AnimatePresence mode="wait">
        {gameState === 'MENU' && (
          <motion.div
            key="menu"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex flex-col items-center z-10 w-full max-w-md px-4"
          >
            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-[#161b22] border border-[#30363d] w-fit mb-6 shadow-lg shadow-purple-500/10">
              <MapIcon size={14} className="text-purple-400" />
              <span className="text-gray-300 font-mono text-xs uppercase tracking-widest">
                Campus Montpellier
              </span>
            </div>
            <h1 className="text-5xl sm:text-6xl font-bold tracking-tighter mb-2 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-accentPink">
              IUT Guessr
            </h1>
            <p className="text-gray-400 mb-8 text-center">
              Saurez-vous retrouver chaque recoin de l&apos;IUT ?
            </p>

            {bestScore > 0 && (
              <div className="mb-6 font-mono text-xs text-accentGreen bg-accentGreen/10 border border-accentGreen/30 px-4 py-2 rounded-full">
                Meilleur score enregistré : {bestScore} pts
              </div>
            )}

            <div className="glass-card w-full p-7 sm:p-8 flex flex-col gap-6">
              <div>
                <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider mb-2">
                  Identifiant
                </label>
                <input
                  type="text"
                  placeholder="Ex: Matis_"
                  maxLength={12}
                  value={pseudo}
                  onChange={(e) => setPseudo(e.target.value)}
                  className="w-full bg-[#0d1117] border border-[#30363d] p-4 rounded-lg text-white font-mono outline-none focus:border-purple-500 transition-colors"
                />
              </div>
              <button
                type="button"
                onClick={startSolo}
                className="w-full p-4 rounded-lg bg-white text-black font-bold uppercase tracking-wider hover:bg-purple-400 hover:text-white transition-all flex items-center justify-center gap-2 group cursor-pointer"
              >
                <Crosshair size={18} className="group-hover:scale-110 transition-transform" />{' '}
                Jouer en Solo
              </button>
              <button
                type="button"
                onClick={() => setShowMenuLeaderboard((prev) => !prev)}
                className="w-full p-2.5 rounded-lg border border-[#30363d] bg-[#0d1117]/80 text-gray-200 font-mono text-xs uppercase tracking-wider hover:border-accentPink/60 transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Trophy size={14} className="text-accentPink" />
                {showMenuLeaderboard ? 'Masquer le classement' : 'Voir le classement'}
              </button>
            </div>
            {showMenuLeaderboard && (
              <div className="w-full mt-4 max-h-64 overflow-y-auto">
                <GameLeaderboard game="iut-guessr" unit="pts" canSubmit={false} compact />
              </div>
            )}
          </motion.div>
        )}

        {gameState === 'PLAYING' && currentLocation && (
          <motion.div
            key="game"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 w-full h-full"
          >
            <div className="absolute inset-0 w-full h-full bg-black z-0">
              <PanoramaViewer
                key={currentLocation.image}
                image={currentLocation.image}
                nextImage={nextLocation?.image || null}
                onReady={handlePanoReady}
              />
            </div>

            {!isPanoReady && (
              <div className="absolute inset-0 z-30 pointer-events-none flex items-center justify-center">
                <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[#110e15]/85 border border-white/15 backdrop-blur-md font-mono text-xs text-white">
                  <Loader2 size={14} className="animate-spin text-accentPink" />
                  <span>Chargement du panorama...</span>
                </div>
              </div>
            )}

            <div className="absolute top-16 sm:top-6 left-1/2 -translate-x-1/2 z-40 glass-card px-4 sm:px-6 py-2.5 sm:py-3 flex items-center gap-5 sm:gap-8">
              <div className="flex flex-col items-center">
                <span className="text-[10px] uppercase font-mono text-gray-400 tracking-widest">
                  Manche
                </span>
                <span className="font-bold text-base sm:text-lg">
                  {round} <span className="text-gray-400 text-xs sm:text-sm">/ {gameLocations.length}</span>
                </span>
              </div>
              <div className="w-px h-7 bg-[#30363d]" />
              <div className="flex flex-col items-center">
                <span className="text-[10px] uppercase font-mono text-gray-400 tracking-widest">
                  Score
                </span>
                <span className="font-bold text-base sm:text-lg text-accentGreen">{score}</span>
              </div>
              <div className="w-px h-7 bg-[#30363d]" />
              <div className="flex flex-col items-center">
                <span className="text-[10px] uppercase font-mono text-gray-400 tracking-widest">
                  Temps
                </span>
                <span
                  className={`font-mono text-lg sm:text-xl font-bold ${
                    !isPanoReady
                      ? 'text-gray-400'
                      : timeLeft <= 5
                        ? 'text-accentPink'
                        : 'text-white'
                  }`}
                >
                  0:{timeLeft < 10 ? `0${timeLeft}` : timeLeft}
                </span>
              </div>
            </div>

            <div
              onMouseEnter={() => setIsMapHovered(true)}
              onMouseLeave={() => {
                setIsMapHovered(false);
                if (mapMode === 'collapsed') setMapMode('auto');
              }}
              className={`absolute bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 max-w-[calc(100vw-2rem)] transition-all duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] glass-card p-2 rounded-2xl overflow-hidden flex flex-col gap-2 ${
                isMapLarge
                  ? 'w-[calc(100vw-2rem)] sm:w-[580px] h-[56vh] sm:h-[460px]'
                  : 'w-[280px] sm:w-[320px] h-[250px] sm:h-[260px]'
              }`}
            >
              <div className="absolute top-3.5 right-3.5 z-[1000] flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsSatellite((prev) => !prev)}
                  className="bg-[#161b22]/85 hover:bg-[#30363d] border border-[#30363d] px-2.5 py-1.5 rounded-lg font-mono text-[11px] backdrop-blur-md transition-colors cursor-pointer"
                  title="Changer le type de carte"
                >
                  {isSatellite ? 'Plan' : 'Satellite'}
                </button>
                <button
                  type="button"
                  onClick={() => setMapMode(isMapLarge ? 'collapsed' : 'expanded')}
                  aria-label={isMapLarge ? 'Réduire la carte' : 'Agrandir la carte'}
                  title={isMapLarge ? 'Réduire la carte' : 'Agrandir la carte'}
                  className="bg-[#161b22]/85 hover:bg-[#30363d] border border-[#30363d] p-1.5 rounded-lg backdrop-blur-md transition-colors cursor-pointer"
                >
                  {isMapLarge ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                </button>
              </div>

              <div className="w-full flex-grow min-h-0 rounded-xl overflow-hidden relative">
                <MapContainer
                  center={[43.636, 3.852]}
                  zoom={17}
                  zoomControl={false}
                  style={{ height: '100%', width: '100%' }}
                >
                  <TileLayer
                    key={isSatellite ? 'sat' : 'plan'}
                    attribution={isSatellite ? SAT_ATTRIBUTION : PLAN_ATTRIBUTION}
                    url={isSatellite ? SAT_TILE_URL : PLAN_TILE_URL}
                    maxZoom={19}
                  />
                  <MapController
                    guessPosition={guessPosition}
                    setGuessPosition={setGuessPosition}
                    canGuess={!hasGuessed}
                  />
                </MapContainer>
              </div>

              <button
                type="button"
                onClick={handleValidation}
                disabled={!guessPosition || hasGuessed}
                className={`w-full py-2.5 px-3 rounded-xl font-bold text-xs sm:text-sm uppercase tracking-wider transition-colors shrink-0 ${
                  guessPosition && !hasGuessed
                    ? 'bg-accentGreen text-[#0d140b] hover:opacity-90 cursor-pointer'
                    : 'bg-[#161b22] text-gray-400 border border-white/10 cursor-not-allowed'
                }`}
              >
                {guessPosition ? 'Valider le point' : 'Placez un repère sur la carte'}
              </button>
            </div>
          </motion.div>
        )}

        {gameState === 'RESULT' && currentLocation && (
          <motion.div
            key="result"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full h-full flex flex-col items-center justify-center p-4 sm:p-8 z-40"
          >
            <h2 className="text-3xl sm:text-4xl font-bold mb-2">Manche {round} terminée</h2>
            <p className="text-gray-300 font-mono text-sm sm:text-base mb-6 sm:mb-8">
              Distance :{' '}
              <span className="text-accentPink">
                {typeof roundDistance === 'number' ? `${roundDistance} m` : roundDistance}
              </span>{' '}
              | Points : <span className="text-accentGreen">{roundScore}</span>
            </p>

            <div className="w-full max-w-4xl h-[48vh] sm:h-[50vh] glass-card rounded-2xl overflow-hidden mb-6 sm:mb-8 relative">
              <MapContainer
                center={[43.636, 3.852]}
                zoom={16}
                zoomControl={false}
                style={{ height: '100%', width: '100%' }}
              >
                <TileLayer
                  key={isSatellite ? 'sat-res' : 'plan-res'}
                  attribution={isSatellite ? SAT_ATTRIBUTION : PLAN_ATTRIBUTION}
                  url={isSatellite ? SAT_TILE_URL : PLAN_TILE_URL}
                  maxZoom={19}
                />
                <Marker position={[currentLocation.lat, currentLocation.lng]} icon={targetIcon} />
                {guessPosition && <Marker position={guessPosition} />}
                {guessPosition && (
                  <Polyline
                    positions={[[currentLocation.lat, currentLocation.lng], guessPosition]}
                    pathOptions={{ color: '#eb77ba', dashArray: '5, 10', weight: 3 }}
                  />
                )}
                <MapController
                  fitLocations={[
                    [currentLocation.lat, currentLocation.lng],
                    ...(guessPosition ? [[guessPosition.lat, guessPosition.lng]] : []),
                  ]}
                />
              </MapContainer>
            </div>

            <button
              type="button"
              onClick={handleNext}
              className="px-8 py-4 rounded-lg bg-white text-black font-bold uppercase tracking-wider hover:bg-accentGreen transition-all cursor-pointer"
            >
              {round < gameLocations.length ? 'Manche suivante' : 'Voir les résultats'}
            </button>
          </motion.div>
        )}

        {gameState === 'END' && (
          <motion.div
            key="end"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center z-10 w-full max-w-lg mx-4 px-5 sm:px-6 glass-card py-8 sm:py-10 max-h-[90vh] overflow-y-auto"
          >
            <h2 className="text-4xl sm:text-5xl font-bold mb-3 text-transparent bg-clip-text bg-gradient-to-r from-accentGreen to-emerald-400">
              Terminé !
            </h2>
            <p className="text-gray-300 font-mono mb-2">Score final de {pseudo}</p>

            {score >= bestScore && score > 0 && (
              <span className="mb-4 font-mono text-xs text-accentPink bg-accentPink/10 border border-accentPink/30 px-3 py-1 rounded-full animate-pulse">
                Nouveau record !
              </span>
            )}

            <div className="text-4xl sm:text-5xl font-bold text-white mb-6">
              {score}{' '}
              <span className="text-xl text-gray-400">/ {gameLocations.length * 5000}</span>
            </div>

            <div className="w-full mb-6">
              <GameLeaderboard
                game="iut-guessr"
                unit="pts"
                canSubmit={roundHistory.length > 0 && score > 0}
                currentScore={score}
                submitPayload={{ rounds: roundHistory }}
                defaultPseudo={pseudo}
                onPseudoChange={setPseudo}
                compact
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full">
              <button
                type="button"
                onClick={startSolo}
                className="flex-1 p-3.5 rounded-lg bg-white text-black font-bold uppercase tracking-wider text-sm hover:bg-accentGreen transition-all cursor-pointer"
              >
                Rejouer
              </button>
              <Link
                to="/jeux"
                className="flex-1 p-3.5 rounded-lg bg-[#161b22] border border-[#30363d] text-white font-bold uppercase tracking-wider text-sm hover:border-accentPink transition-colors text-center"
              >
                Retour au Bac à sable
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
