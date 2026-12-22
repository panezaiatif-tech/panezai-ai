import React, { useState, useEffect, useMemo } from 'react';
import {
  Globe,
  Newspaper,
  Calendar,
  MapPin,
  Trophy,
  Cpu,
  TrendingUp,
  Users,
  CloudSun,
  Sparkles,
  Search,
  ExternalLink,
  Volume2,
  X,
  ChevronRight,
  ShieldAlert,
  Flame,
  ArrowRight,
  Filter,
  CheckCircle2,
  Clock,
  Building,
  GraduationCap,
  HeartPulse,
  Wind,
  Compass,
  Layers,
  Send,
  Loader2,
  RefreshCw,
  BookOpen
} from 'lucide-react';
import {
  WORLD_NEWS_DATABASE,
  YEAR_2026_EVENTS,
  COUNTRIES_DATABASE,
  PAKISTAN_REGIONS_DATABASE,
  SPORTS_DATABASE,
  SCIENCE_TECH_DATABASE,
  WORLD_ECONOMY_INDICATORS,
  PEOPLE_OF_2026,
  type WorldNewsItem,
  type YearEvent2026,
  type CountryProfile,
  type PakistanRegionDetail,
  type BalochistanDistrictDetail,
  type SportsCoverageItem,
  type ScienceTechBreakthrough,
  type EconomicIndicator2026,
  type PersonOf2026
} from '../data/worldIntelligenceData';

interface WorldIntelligenceStudioProps {
  token?: string | null;
  onSpeak?: (text: string) => void;
  initialView?: string;
}

type TabType =
  | 'overview'
  | 'news'
  | 'calendar'
  | 'countries'
  | 'pakistan'
  | 'sports'
  | 'science'
  | 'economy'
  | 'people'
  | 'weather'
  | 'ask_ai';

export const WorldIntelligenceStudio: React.FC<WorldIntelligenceStudioProps> = ({
  token,
  onSpeak,
  initialView = 'overview'
}) => {
  const [activeTab, setActiveTab] = useState<TabType>((initialView as TabType) || 'overview');
  const [searchQuery, setSearchQuery] = useState('');

  // News State
  const [selectedNewsCategory, setSelectedNewsCategory] = useState<string>('all');
  const [activeNewsModal, setActiveNewsModal] = useState<WorldNewsItem | null>(null);

  // Calendar State
  const [selectedMonth, setSelectedMonth] = useState<number>(0); // 0 = all
  const [selectedCalendarCategory, setSelectedCalendarCategory] = useState<string>('all');

  // Country Explorer State
  const [selectedContinent, setSelectedContinent] = useState<string>('all');
  const [activeCountryModal, setActiveCountryModal] = useState<CountryProfile | null>(null);

  // Pakistan Hub State
  const [selectedPakistanRegion, setSelectedPakistanRegion] = useState<string>('balochistan');
  const [selectedBalochistanDistrict, setSelectedBalochistanDistrict] = useState<BalochistanDistrictDetail | null>(null);

  // Sports State
  const [selectedSportFilter, setSelectedSportFilter] = useState<string>('all');

  // Live Weather State
  const [weatherCityInput, setWeatherCityInput] = useState<string>('Quetta');
  const [weatherLoading, setWeatherLoading] = useState<boolean>(false);
  const [weatherData, setWeatherData] = useState<any>(null);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  // Ask AI State
  const [aiQuestion, setAiQuestion] = useState<string>('');
  const [aiLanguage, setAiLanguage] = useState<string>('English');
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiAnswer, setAiAnswer] = useState<{
    answer: string;
    keyDates: string[];
    verifiedSources: string[];
    keyTakeaways: string[];
  } | null>(null);

  // Fetch initial weather for Quetta on mount
  useEffect(() => {
    fetchWeather('Quetta');
  }, []);

  const fetchWeather = async (city: string) => {
    if (!city.trim()) return;
    setWeatherLoading(true);
    setWeatherError(null);
    try {
      const res = await fetch(`/api/world/weather?city=${encodeURIComponent(city.trim())}`);
      const data = await res.json();
      if (data.success) {
        setWeatherData(data);
      } else {
        setWeatherError(data.message || 'City not found');
      }
    } catch (err: any) {
      setWeatherError('Failed to fetch real-time weather observations.');
    } finally {
      setWeatherLoading(false);
    }
  };

  const handleAskAi = async (overridePrompt?: string) => {
    const q = overridePrompt || aiQuestion;
    if (!q.trim()) return;
    setAiLoading(true);
    try {
      const res = await fetch('/api/world/ask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          question: q.trim(),
          language: aiLanguage,
          topic: activeTab
        })
      });
      const data = await res.json();
      if (data.success && data.result) {
        setAiAnswer(data.result);
      }
    } catch (err: any) {
      console.error('Ask AI error:', err);
    } finally {
      setAiLoading(false);
    }
  };

  const handleSpeech = (text: string) => {
    if (onSpeak) {
      onSpeak(text);
    } else if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Filtered News
  const filteredNews = useMemo(() => {
    return WORLD_NEWS_DATABASE.filter(item => {
      const matchCat = selectedNewsCategory === 'all' || item.category === selectedNewsCategory;
      const matchSearch =
        !searchQuery ||
        item.headline.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.explanation.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.peopleOrgs.some(p => p.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchCat && matchSearch;
    });
  }, [selectedNewsCategory, searchQuery]);

  // Filtered Events
  const filteredEvents = useMemo(() => {
    return YEAR_2026_EVENTS.filter(ev => {
      const matchMonth = selectedMonth === 0 || ev.month === selectedMonth;
      const matchCat = selectedCalendarCategory === 'all' || ev.category === selectedCalendarCategory;
      const matchSearch =
        !searchQuery ||
        ev.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ev.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ev.purpose.toLowerCase().includes(searchQuery.toLowerCase());
      return matchMonth && matchCat && matchSearch;
    });
  }, [selectedMonth, selectedCalendarCategory, searchQuery]);

  // Filtered Countries
  const filteredCountries = useMemo(() => {
    return COUNTRIES_DATABASE.filter(c => {
      const matchCont = selectedContinent === 'all' || c.continent.toLowerCase() === selectedContinent.toLowerCase();
      const matchSearch =
        !searchQuery ||
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.capital.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.majorCities.some(city => city.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchCont && matchSearch;
    });
  }, [selectedContinent, searchQuery]);

  // Filtered Sports
  const filteredSports = useMemo(() => {
    return SPORTS_DATABASE.filter(s => {
      const matchSport = selectedSportFilter === 'all' || s.sport.toLowerCase() === selectedSportFilter.toLowerCase();
      const matchSearch =
        !searchQuery ||
        s.tournament.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.participantsOrTeams.toLowerCase().includes(searchQuery.toLowerCase());
      return matchSport && matchSearch;
    });
  }, [selectedSportFilter, searchQuery]);

  // Active Pakistan Region
  const currentPakistanRegion = useMemo(() => {
    return PAKISTAN_REGIONS_DATABASE.find(r => r.id === selectedPakistanRegion) || PAKISTAN_REGIONS_DATABASE[0];
  }, [selectedPakistanRegion]);

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-purple-900 selection:text-white">
      {/* Top Banner & Header */}
      <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur sticky top-0 z-30 px-4 lg:px-8 py-3">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-purple-950/50">
              <Globe className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-white">PANEZAI World Intelligence</h1>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-purple-900/60 border border-purple-700/50 text-purple-300">
                  2026 Archive & Live
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Authoritative Global Knowledge · 195+ Countries · 2026 Yearly Timeline · Pakistan & Balochistan Hub
              </p>
            </div>
          </div>

          {/* Quick Search */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search news, countries, 2026 events, cities..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950/80 border border-slate-700 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Studio Navigation Bar */}
        <div className="max-w-7xl mx-auto mt-3 overflow-x-auto scrollbar-none flex items-center gap-1.5 border-t border-slate-800/80 pt-2 text-xs">
          {[
            { id: 'overview', label: 'Overview', icon: Compass },
            { id: 'news', label: 'Global News (10-Point)', icon: Newspaper },
            { id: 'calendar', label: '2026 Calendar', icon: Calendar },
            { id: 'countries', label: 'Country Explorer', icon: Globe },
            { id: 'pakistan', label: 'Pakistan & Balochistan Hub', icon: MapPin },
            { id: 'sports', label: '2026 Sports Center', icon: Trophy },
            { id: 'science', label: 'Science & AI 2026', icon: Cpu },
            { id: 'economy', label: 'World Economy', icon: TrendingUp },
            { id: 'people', label: 'People & Achievements', icon: Users },
            { id: 'weather', label: 'Live Weather', icon: CloudSun },
            { id: 'ask_ai', label: 'Ask World Intelligence AI', icon: Sparkles }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-purple-600 text-white shadow-md shadow-purple-950/50'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-6">
        {/* ==================================================================== */}
        {/* 1. OVERVIEW VIEW */}
        {/* ==================================================================== */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Hero Card */}
            <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-r from-slate-900 via-purple-950/40 to-slate-900 p-6 lg:p-8">
              <div className="max-w-2xl space-y-3">
                <span className="text-xs uppercase tracking-wider font-bold text-purple-400">
                  Global Knowledge Base · Complete Year 2026
                </span>
                <h2 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
                  Comprehensive 2026 World Intelligence
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Real-time geopolitical reporting, structured 10-point investigative news briefs, sovereign country profiles,
                  complete Jan–Dec 2026 events database, and deep administrative intelligence spanning Pakistan, Balochistan
                  (Quetta, Khanozai, Pishin, Ziarat, Chaman, Gwadar), and 195+ global nations.
                </p>
                <div className="pt-2 flex flex-wrap gap-2 text-xs">
                  <button
                    onClick={() => setActiveTab('ask_ai')}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 font-semibold text-white shadow"
                  >
                    <Sparkles className="w-4 h-4" />
                    Query 2026 AI Engine
                  </button>
                  <button
                    onClick={() => setActiveTab('news')}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium"
                  >
                    <Newspaper className="w-4 h-4" />
                    Browse News Feed
                  </button>
                  <button
                    onClick={() => setActiveTab('pakistan')}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-950/70 border border-emerald-700/60 hover:bg-emerald-900/60 text-emerald-300 font-medium"
                  >
                    <MapPin className="w-4 h-4" />
                    Pakistan & Balochistan Hub
                  </button>
                </div>
              </div>
            </div>

            {/* Metric Tiles */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-slate-400 text-xs font-medium">Sovereign Countries</div>
                <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-white">195+</div>
                <div className="text-xs text-slate-500 mt-0.5">Capitals, institutions, GDP</div>
              </div>
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-slate-400 text-xs font-medium">2026 Events Documented</div>
                <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-purple-400">12 Months</div>
                <div className="text-xs text-slate-500 mt-0.5">Jan 1 to Dec 31 scheduled</div>
              </div>
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-slate-400 text-xs font-medium">Pakistan Administrative Units</div>
                <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-emerald-400">7 Units + 6 Districts</div>
                <div className="text-xs text-slate-500 mt-0.5">Quetta, Khanozai, Gwadar, etc.</div>
              </div>
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-slate-400 text-xs font-medium">Live Weather Engine</div>
                <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-cyan-400">Open-Meteo</div>
                <div className="text-xs text-slate-500 mt-0.5">Global cities & real-time radar</div>
              </div>
            </div>

            {/* Top Breaking News Preview */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Flame className="w-4 h-4 text-amber-400" />
                  <h3 className="text-base font-bold text-white">Top 2026 Intelligence Stories</h3>
                </div>
                <button
                  onClick={() => setActiveTab('news')}
                  className="text-xs text-purple-400 hover:text-purple-300 font-medium flex items-center gap-1"
                >
                  View all 10-point briefs <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {WORLD_NEWS_DATABASE.slice(0, 4).map((story) => (
                  <div
                    key={story.id}
                    onClick={() => setActiveNewsModal(story)}
                    className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 hover:border-purple-600/60 cursor-pointer transition-colors space-y-2 group"
                  >
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span className="font-semibold text-purple-400 uppercase tracking-wider">
                        {story.country} · {story.category}
                      </span>
                      <span>{story.dateTime}</span>
                    </div>
                    <h4 className="text-sm font-bold text-white group-hover:text-purple-300 transition-colors line-clamp-2">
                      {story.headline}
                    </h4>
                    <p className="text-xs text-slate-400 line-clamp-2">{story.explanation}</p>
                    <div className="pt-2 flex items-center justify-between text-xs text-slate-500">
                      <span>{story.location}</span>
                      <span className="text-purple-400 font-medium flex items-center gap-1">
                        Read 10-Point Brief <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Live Weather Widget */}
            <div className="p-5 rounded-xl bg-slate-900/70 border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-cyan-950/80 border border-cyan-800/50 flex items-center justify-center text-cyan-400">
                  <CloudSun className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-xs text-slate-400">Live Global Weather Observation</div>
                  <div className="text-base font-bold text-white">
                    {weatherData ? `${weatherData.city}, ${weatherData.country}` : 'Quetta, Balochistan'}
                  </div>
                  <div className="text-xs text-cyan-400 font-mono mt-0.5">
                    {weatherData?.current
                      ? `${weatherData.current.temperature}°C · ${weatherData.current.condition} · Wind ${weatherData.current.windspeed} km/h`
                      : 'Loading live observations...'}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('weather')}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200"
              >
                Search Any Global City
              </button>
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* 2. GLOBAL NEWS (10-POINT ANALYSIS) */}
        {/* ==================================================================== */}
        {activeTab === 'news' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white">Worldwide Live News & Intelligence</h2>
                <p className="text-xs text-slate-400">
                  Mandatory 10-point analysis for every story: what happened, why, consequences, latest updates, and verified sources.
                </p>
              </div>

              {/* Category Filter Pills */}
              <div className="flex flex-wrap gap-1.5 text-xs">
                {[
                  { id: 'all', label: 'All News' },
                  { id: 'pakistan', label: 'Pakistan' },
                  { id: 'international', label: 'International' },
                  { id: 'politics', label: 'Politics & Diplomacy' },
                  { id: 'science_tech', label: 'Science & AI' },
                  { id: 'economy', label: 'Economy' },
                  { id: 'sports', label: 'Sports' }
                ].map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedNewsCategory(cat.id)}
                    className={`px-3 py-1 rounded-lg font-medium transition-colors ${
                      selectedNewsCategory === cat.id
                        ? 'bg-purple-600 text-white'
                        : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* News Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredNews.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between p-5 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-purple-600/70 transition-colors space-y-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-purple-400 uppercase tracking-wide">
                        {item.country} · {item.category}
                      </span>
                      <span className="text-slate-500 font-mono text-[11px]">{item.dateTime}</span>
                    </div>

                    <h3 className="text-sm font-bold text-white leading-snug hover:text-purple-300 transition-colors">
                      {item.headline}
                    </h3>

                    <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                      {item.explanation}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-800/70 flex items-center justify-between">
                    <div className="text-[11px] text-slate-500 truncate max-w-[150px]">
                      {item.location}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleSpeech(`${item.headline}. ${item.explanation}`)}
                        className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
                        title="Listen to headline"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setActiveNewsModal(item)}
                        className="px-2.5 py-1 rounded bg-purple-600/90 hover:bg-purple-600 text-xs font-semibold text-white"
                      >
                        10-Point Brief
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredNews.length === 0 && (
              <div className="text-center py-12 text-slate-500 text-sm">
                No news items matching "{searchQuery}".
              </div>
            )}
          </div>
        )}

        {/* 10-Point Intelligence Brief Modal */}
        {activeNewsModal && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="max-w-2xl w-full max-h-[90vh] overflow-y-auto bg-slate-900 border border-slate-700 rounded-2xl p-6 space-y-5 text-xs text-slate-300">
              <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-3">
                <div>
                  <div className="text-[11px] uppercase tracking-wider font-bold text-purple-400">
                    Mandatory 10-Point Intelligence Analysis
                  </div>
                  <h3 className="text-base font-bold text-white mt-1">{activeNewsModal.headline}</h3>
                </div>
                <button
                  onClick={() => setActiveNewsModal(null)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3">
                <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800">
                  <div className="font-bold text-slate-200">1. Headline</div>
                  <div className="text-slate-300 mt-0.5">{activeNewsModal.headline}</div>
                </div>

                <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800">
                  <div className="font-bold text-slate-200">2. Complete Explanation</div>
                  <div className="text-slate-300 mt-0.5 leading-relaxed">{activeNewsModal.explanation}</div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800">
                    <div className="font-bold text-slate-200">3. Country & Location</div>
                    <div className="text-slate-300 mt-0.5">{activeNewsModal.country} ({activeNewsModal.location})</div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800">
                    <div className="font-bold text-slate-200">4. Date & Time</div>
                    <div className="text-slate-300 mt-0.5 font-mono">{activeNewsModal.dateTime}</div>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800">
                  <div className="font-bold text-slate-200">5. People or Organizations Involved</div>
                  <div className="text-slate-300 mt-0.5">{activeNewsModal.peopleOrgs.join(', ')}</div>
                </div>

                <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800">
                  <div className="font-bold text-slate-200">6. What Happened?</div>
                  <div className="text-slate-300 mt-0.5 leading-relaxed">{activeNewsModal.whatHappened}</div>
                </div>

                <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800">
                  <div className="font-bold text-slate-200">7. Why Did It Happen?</div>
                  <div className="text-slate-300 mt-0.5 leading-relaxed">{activeNewsModal.whyItHappened}</div>
                </div>

                <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800">
                  <div className="font-bold text-slate-200">8. What are its Consequences?</div>
                  <div className="text-slate-300 mt-0.5 leading-relaxed">{activeNewsModal.consequences}</div>
                </div>

                <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800">
                  <div className="font-bold text-slate-200">9. Latest Developments</div>
                  <div className="text-slate-300 mt-0.5 leading-relaxed">{activeNewsModal.latestDevelopments}</div>
                </div>

                <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800">
                  <div className="font-bold text-slate-200">10. Verified Source Links</div>
                  <div className="mt-1 space-y-1">
                    {activeNewsModal.sources.map((s, idx) => (
                      <div key={idx} className="flex items-center justify-between text-[11px] text-purple-400">
                        <span>{s.name} ({s.date})</span>
                        <a href={s.url} target="_blank" rel="noopener noreferrer" className="hover:underline flex items-center gap-1">
                          Source Link <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => handleSpeech(`${activeNewsModal.headline}. ${activeNewsModal.whatHappened}. Consequences: ${activeNewsModal.consequences}`)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-medium"
                >
                  <Volume2 className="w-3.5 h-3.5" /> Read Full Brief Aloud
                </button>
                <button
                  onClick={() => setActiveNewsModal(null)}
                  className="px-4 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 font-semibold text-white"
                >
                  Close Brief
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* 3. 2026 CALENDAR & YEAR IN REVIEW */}
        {/* ==================================================================== */}
        {activeTab === 'calendar' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-white">Complete 2026 Yearly Events Database</h2>
              <p className="text-xs text-slate-400">
                Chronological Jan 1 to Dec 31 coverage of global summits, space missions, sporting championships, elections, and cultural festivals.
              </p>
            </div>

            {/* Month Filter Tabs */}
            <div className="flex items-center gap-1 overflow-x-auto scrollbar-none pb-2">
              <button
                onClick={() => setSelectedMonth(0)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedMonth === 0 ? 'bg-purple-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                All 2026 Months
              </button>
              {[
                'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
              ].map((m, idx) => {
                const monthNum = idx + 1;
                return (
                  <button
                    key={m}
                    onClick={() => setSelectedMonth(monthNum)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                      selectedMonth === monthNum ? 'bg-purple-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    {m} (0{monthNum})
                  </button>
                );
              })}
            </div>

            {/* Category Filter */}
            <div className="flex flex-wrap gap-2 text-xs">
              {[
                { id: 'all', label: 'All Categories' },
                { id: 'summit', label: 'Summits & Diplomacy' },
                { id: 'sports', label: 'Sports Championships' },
                { id: 'space_science', label: 'Space & Science' },
                { id: 'cultural_religious', label: 'Cultural & Religious' },
                { id: 'elections', label: 'Elections' },
                { id: 'tech_expo', label: 'Tech Expos' }
              ].map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCalendarCategory(cat.id)}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    selectedCalendarCategory === cat.id
                      ? 'bg-slate-800 text-purple-400 font-bold border border-purple-500/50'
                      : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Events Timeline List */}
            <div className="space-y-4">
              {filteredEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="p-5 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-purple-950 text-purple-300 border border-purple-800/60">
                        {ev.category}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                        ev.status === 'completed'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : ev.status === 'ongoing'
                          ? 'bg-amber-950 text-amber-300 border border-amber-800'
                          : 'bg-blue-950 text-blue-300 border border-blue-800'
                      }`}>
                        {ev.status}
                      </span>
                      <span className="text-xs font-mono text-slate-400">{ev.dateRange}</span>
                    </div>
                    <div className="text-xs text-slate-400 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-purple-400" /> {ev.location}
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-white">{ev.title}</h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800/80 space-y-1">
                      <div className="font-semibold text-slate-300">Purpose & Agenda</div>
                      <div className="text-slate-400 leading-relaxed">{ev.purpose}</div>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800/80 space-y-1">
                      <div className="font-semibold text-slate-300">Outcomes & Significance</div>
                      <div className="text-slate-400 leading-relaxed">{ev.outcomes}</div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-[11px] text-slate-500">
                    <div>
                      <span className="text-slate-400 font-medium">Participants:</span> {ev.participants.join(', ')}
                    </div>
                    <button
                      onClick={() => handleSpeech(`${ev.title}. Location: ${ev.location}. Purpose: ${ev.purpose}. Outcomes: ${ev.outcomes}`)}
                      className="flex items-center gap-1 text-purple-400 hover:text-purple-300"
                    >
                      <Volume2 className="w-3 h-3" /> Listen
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* 4. COUNTRY EXPLORER (195+ SOVEREIGN COUNTRIES) */}
        {/* ==================================================================== */}
        {activeTab === 'countries' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white">Sovereign Country Explorer</h2>
                <p className="text-xs text-slate-400">
                  Comprehensive profiles: official names, governments, institutions, geography, economy, education, and 2026 developments.
                </p>
              </div>

              {/* Continent Filter */}
              <div className="flex flex-wrap gap-1.5 text-xs">
                {['all', 'Asia', 'Europe', 'Africa', 'Americas', 'Oceania'].map(cont => (
                  <button
                    key={cont}
                    onClick={() => setSelectedContinent(cont)}
                    className={`px-3 py-1 rounded-lg font-medium transition-colors ${
                      selectedContinent === cont
                        ? 'bg-purple-600 text-white'
                        : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                    }`}
                  >
                    {cont === 'all' ? 'All Continents' : cont}
                  </button>
                ))}
              </div>
            </div>

            {/* Country Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCountries.map((c) => (
                <div
                  key={c.id}
                  onClick={() => setActiveCountryModal(c)}
                  className="p-5 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-purple-600/70 cursor-pointer transition-colors space-y-3 group"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="text-3xl">{c.flagEmoji}</span>
                      <div>
                        <h3 className="text-base font-bold text-white group-hover:text-purple-300 transition-colors">
                          {c.name}
                        </h3>
                        <div className="text-xs text-slate-400">{c.continent} · Capital: {c.capital}</div>
                      </div>
                    </div>
                  </div>

                  <div className="text-xs space-y-1 text-slate-400">
                    <div><span className="text-slate-300 font-medium">Population:</span> {c.population}</div>
                    <div><span className="text-slate-300 font-medium">Currency:</span> {c.currency}</div>
                    <div><span className="text-slate-300 font-medium">Structure:</span> {c.governmentStructure}</div>
                  </div>

                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs text-purple-400 font-medium">
                    <span>View Complete Dossier</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Country Deep Dossier Modal */}
        {activeCountryModal && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="max-w-3xl w-full max-h-[90vh] overflow-y-auto bg-slate-900 border border-slate-700 rounded-2xl p-6 space-y-5 text-xs text-slate-300">
              <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-3">
                  <span className="text-4xl">{activeCountryModal.flagEmoji}</span>
                  <div>
                    <h3 className="text-lg font-bold text-white">{activeCountryModal.officialName}</h3>
                    <div className="text-xs text-purple-400">
                      {activeCountryModal.continent} · Capital: {activeCountryModal.capital} · Currency: {activeCountryModal.currency}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setActiveCountryModal(null)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800">
                    <div className="font-bold text-slate-400">Population (2026)</div>
                    <div className="text-slate-200 mt-0.5 font-mono">{activeCountryModal.population}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800">
                    <div className="font-bold text-slate-400">Head of State</div>
                    <div className="text-slate-200 mt-0.5">{activeCountryModal.headOfState}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800">
                    <div className="font-bold text-slate-400">Head of Govt</div>
                    <div className="text-slate-200 mt-0.5">{activeCountryModal.headOfGovernment}</div>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800">
                  <div className="font-bold text-slate-200">Government & Constitution</div>
                  <div className="text-slate-300 mt-0.5">{activeCountryModal.governmentStructure}</div>
                  <div className="mt-1 text-[11px] text-slate-400">
                    <span className="font-semibold text-slate-300">Key National Institutions:</span>{' '}
                    {activeCountryModal.nationalInstitutions.join(' · ')}
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800">
                  <div className="font-bold text-slate-200">Major Administrative Subdivisions</div>
                  <div className="text-slate-300 mt-0.5">{activeCountryModal.majorSubdivisions.join(' · ')}</div>
                </div>

                <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800">
                  <div className="font-bold text-slate-200">Key 2026 National & International Developments</div>
                  <div className="text-slate-300 mt-0.5 leading-relaxed">{activeCountryModal.key2026Developments}</div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800">
                    <div className="font-bold text-slate-200">Economy & Major Industries</div>
                    <div className="text-slate-300 mt-0.5 leading-relaxed">{activeCountryModal.economyIndustries}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800">
                    <div className="font-bold text-slate-200">Education & Healthcare Infrastructure</div>
                    <div className="text-slate-300 mt-0.5 leading-relaxed">{activeCountryModal.educationHealth}</div>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800">
                  <div className="font-bold text-slate-200">Major Cities & Urban Metropolises</div>
                  <div className="text-slate-300 mt-0.5">{activeCountryModal.majorCities.join(', ')}</div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => handleSpeech(`${activeCountryModal.name}. Capital: ${activeCountryModal.capital}. Population: ${activeCountryModal.population}. 2026 Developments: ${activeCountryModal.key2026Developments}`)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-medium"
                >
                  <Volume2 className="w-3.5 h-3.5" /> Read Dossier
                </button>
                <button
                  onClick={() => setActiveCountryModal(null)}
                  className="px-4 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 font-semibold text-white"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* 5. PAKISTAN & BALOCHISTAN HUB */}
        {/* ==================================================================== */}
        {activeTab === 'pakistan' && (
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl">🇵🇰</span>
                <h2 className="text-xl font-bold text-white">Pakistan Complete Knowledge & Balochistan Hub</h2>
              </div>
              <p className="text-xs text-slate-400">
                Detailed administrative, educational, economic, and regional intelligence covering Federal, Punjab, Sindh,
                Khyber Pakhtunkhwa, Balochistan, Gilgit-Baltistan, and Azad Jammu & Kashmir.
              </p>
            </div>

            {/* Region Selector Pills */}
            <div className="flex flex-wrap gap-2 text-xs">
              {PAKISTAN_REGIONS_DATABASE.map(reg => (
                <button
                  key={reg.id}
                  onClick={() => {
                    setSelectedPakistanRegion(reg.id);
                    setSelectedBalochistanDistrict(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                    selectedPakistanRegion === reg.id
                      ? 'bg-emerald-600 text-white shadow-md shadow-emerald-950/50'
                      : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
                  }`}
                >
                  {reg.name}
                </button>
              ))}
            </div>

            {/* Region Overview Card */}
            <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                  <h3 className="text-lg font-bold text-white">{currentPakistanRegion.name}</h3>
                  <div className="text-xs text-emerald-400">
                    {currentPakistanRegion.type} · Capital: {currentPakistanRegion.capital} · Population: {currentPakistanRegion.population}
                  </div>
                </div>
                <div className="text-xs text-slate-400">
                  Administration: <span className="text-slate-200">{currentPakistanRegion.administration}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-1">
                  <div className="font-bold text-slate-300 flex items-center gap-1.5">
                    <Building className="w-4 h-4 text-emerald-400" /> Economic & Resource Drivers
                  </div>
                  <div className="text-slate-400 leading-relaxed">{currentPakistanRegion.economyProjects.join(' · ')}</div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-1">
                  <div className="font-bold text-slate-300 flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4 text-cyan-400" /> Education & Healthcare Systems
                  </div>
                  <div className="text-slate-400 leading-relaxed">{currentPakistanRegion.educationBoards.join(' · ')}</div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-1 text-xs">
                <div className="font-bold text-slate-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-purple-400" /> Key 2026 Strategic Developments
                </div>
                <div className="text-slate-400 leading-relaxed">{currentPakistanRegion.milestones2026.join(' · ')}</div>
              </div>

              <div className="text-xs text-slate-400">
                <span className="font-semibold text-slate-300">Key Districts & Divisions:</span>{' '}
                {currentPakistanRegion.keyDistricts.join(', ')}
              </div>
            </div>

            {/* Deep Balochistan Districts Section (If Balochistan is selected) */}
            {currentPakistanRegion.id === 'balochistan' && currentPakistanRegion.detailedDistricts && (
              <div className="space-y-4 pt-4 border-t border-slate-800">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-emerald-400" />
                    Balochistan District Deep Dive (Quetta, Khanozai, Pishin, Ziarat, Chaman, Gwadar)
                  </h3>
                  <p className="text-xs text-slate-400">
                    Comprehensive local district intelligence, elevation, economic drivers, institutions, and 2026 infrastructure.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {currentPakistanRegion.detailedDistricts.map((d: BalochistanDistrictDetail) => (
                    <div
                      key={d.id}
                      onClick={() => setSelectedBalochistanDistrict(d)}
                      className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-emerald-500/70 cursor-pointer transition-colors space-y-2 group"
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                          {d.name}
                        </h4>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800/60 font-semibold">
                          {d.status}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400">
                        Elevation: <span className="text-slate-300 font-mono">{d.elevation}</span> · Pop: {d.population}
                      </div>
                      <div className="text-xs text-slate-400 line-clamp-2">
                        {d.economicDrivers}
                      </div>
                      <div className="pt-2 flex items-center justify-between text-xs text-emerald-400 font-medium">
                        <span>View District Details</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Balochistan District Modal */}
        {selectedBalochistanDistrict && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="max-w-2xl w-full max-h-[90vh] overflow-y-auto bg-slate-900 border border-emerald-700/60 rounded-2xl p-6 space-y-4 text-xs text-slate-300">
              <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-3">
                <div>
                  <div className="text-[11px] uppercase tracking-wider font-bold text-emerald-400">
                    Balochistan District Dossier
                  </div>
                  <h3 className="text-base font-bold text-white mt-1">{selectedBalochistanDistrict.name}</h3>
                  <div className="text-xs text-slate-400 mt-0.5">
                    {selectedBalochistanDistrict.status} · Elevation: {selectedBalochistanDistrict.elevation} · Population: {selectedBalochistanDistrict.population}
                  </div>
                </div>
                <button
                  onClick={() => setSelectedBalochistanDistrict(null)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3">
                <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800">
                  <div className="font-bold text-slate-200">Geography & Climate</div>
                  <div className="text-slate-300 mt-0.5 leading-relaxed">{selectedBalochistanDistrict.geographyClimate}</div>
                </div>

                <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800">
                  <div className="font-bold text-slate-200">Economic Drivers & Agriculture</div>
                  <div className="text-slate-300 mt-0.5 leading-relaxed">{selectedBalochistanDistrict.economicDrivers}</div>
                </div>

                <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800">
                  <div className="font-bold text-slate-200">Education & Health Facilities</div>
                  <div className="text-slate-300 mt-0.5 leading-relaxed">{selectedBalochistanDistrict.educationHealth}</div>
                </div>

                <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800">
                  <div className="font-bold text-slate-200">Key 2026 Strategic Developments</div>
                  <div className="text-slate-300 mt-0.5 leading-relaxed">{selectedBalochistanDistrict.key2026Developments}</div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => handleSpeech(`${selectedBalochistanDistrict.name}. Elevation: ${selectedBalochistanDistrict.elevation}. Economic drivers: ${selectedBalochistanDistrict.economicDrivers}. 2026 Projects: ${selectedBalochistanDistrict.key2026Developments}`)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-medium"
                >
                  <Volume2 className="w-3.5 h-3.5" /> Read Aloud
                </button>
                <button
                  onClick={() => setSelectedBalochistanDistrict(null)}
                  className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-semibold text-white"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* 6. 2026 SPORTS CENTER */}
        {/* ==================================================================== */}
        {activeTab === 'sports' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white">2026 Global Sports Coverage Engine</h2>
                <p className="text-xs text-slate-400">
                  Football World Cup 2026, ICC Cricket Tournaments, Formula 1 2026 Regulations, Tennis Grand Slams, and Combat Sports.
                </p>
              </div>

              {/* Sport Filter */}
              <div className="flex flex-wrap gap-1.5 text-xs">
                {['all', 'Football', 'Cricket', 'Formula 1', 'Tennis', 'Basketball'].map(sp => (
                  <button
                    key={sp}
                    onClick={() => setSelectedSportFilter(sp)}
                    className={`px-3 py-1 rounded-lg font-medium transition-colors ${
                      selectedSportFilter === sp
                        ? 'bg-purple-600 text-white'
                        : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                    }`}
                  >
                    {sp === 'all' ? 'All Sports' : sp}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredSports.map((s) => (
                <div
                  key={s.id}
                  className="p-5 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 space-y-3"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-purple-400 uppercase tracking-wide">
                      {s.sport} · {s.tournament}
                    </span>
                    <span className="text-slate-400 font-mono">{s.dateOrSchedule}</span>
                  </div>

                  <h3 className="text-sm font-bold text-white leading-snug">{s.title}</h3>

                  <p className="text-xs text-slate-400 leading-relaxed">{s.details}</p>

                  <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-800/80">
                    <div>
                      <span className="text-slate-400 font-medium">Status & Standing:</span>
                      <div className="text-slate-200 font-medium">{s.status} {s.scoreOrRanking ? `(${s.scoreOrRanking})` : ''}</div>
                    </div>
                    <div>
                      <span className="text-slate-400 font-medium">Participants / Teams:</span>
                      <div className="text-slate-200 truncate">{s.participantsOrTeams}</div>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800 text-[11px] text-slate-300">
                    <span className="font-semibold text-purple-400">Analysis & Significance:</span> {s.analysis}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* 7. SCIENCE, TECH & AI 2026 */}
        {/* ==================================================================== */}
        {activeTab === 'science' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-white">2026 Science, Technology & AI Breakthroughs</h2>
              <p className="text-xs text-slate-400">
                Frontier foundation models, deep space lunar habitats, in vivo genomic medicine, and commercial solid-state energy storage.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SCIENCE_TECH_DATABASE.map((tech) => (
                <div
                  key={tech.id}
                  className="p-5 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-purple-600/60 transition-colors space-y-3"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-purple-400 uppercase tracking-wide">{tech.field}</span>
                    <span className="text-slate-400 font-mono">{tech.date}</span>
                  </div>

                  <h3 className="text-base font-bold text-white">{tech.title}</h3>

                  <p className="text-xs text-slate-400 leading-relaxed">{tech.description}</p>

                  <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 text-xs space-y-1">
                    <div className="font-semibold text-slate-300">Scientific Significance</div>
                    <div className="text-slate-400 leading-relaxed">{tech.significance}</div>
                  </div>

                  <div className="pt-2 flex items-center justify-between text-xs text-slate-500">
                    <span>Lead: <strong className="text-slate-300">{tech.leadOrgOrPerson}</strong> ({tech.status})</span>
                    <button
                      onClick={() => handleSpeech(`${tech.title}. ${tech.description}. Lead: ${tech.leadOrgOrPerson}`)}
                      className="text-purple-400 hover:text-purple-300 flex items-center gap-1"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> Read
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* 8. WORLD ECONOMY */}
        {/* ==================================================================== */}
        {activeTab === 'economy' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-white">2026 Global Macroeconomic Indicators & Markets</h2>
              <p className="text-xs text-slate-400">
                GDP projections, central bank benchmark rates, inflation benchmarks, and primary industrial export matrices.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {WORLD_ECONOMY_INDICATORS.map((eco, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-white">{eco.region}</h3>
                    <span className="text-xs font-mono font-bold text-emerald-400">GDP {eco.gdpGrowth}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2 rounded bg-slate-950/60 border border-slate-800">
                      <div className="text-slate-500 text-[10px]">Inflation Rate</div>
                      <div className="text-slate-200 font-mono font-semibold">{eco.inflationRate}</div>
                    </div>
                    <div className="p-2 rounded bg-slate-950/60 border border-slate-800">
                      <div className="text-slate-500 text-[10px]">Benchmark Rate</div>
                      <div className="text-slate-200 font-mono font-semibold">{eco.benchmarkRate}</div>
                    </div>
                  </div>

                  <div className="text-xs text-slate-400 space-y-1">
                    <div className="font-semibold text-slate-300">2026 Core Theme:</div>
                    <div className="leading-relaxed">{eco.majorTheme2026}</div>
                  </div>

                  <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-800/80">
                    <span className="font-medium text-slate-400">Primary Exports:</span> {eco.primaryExport}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* 9. PEOPLE & ACHIEVEMENTS OF 2026 */}
        {/* ==================================================================== */}
        {activeTab === 'people' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-white">People & Historic Achievements of 2026</h2>
              <p className="text-xs text-slate-400">
                Luminaries, scientists, technologists, athletes, and humanitarians shaping global history throughout 2026.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {PEOPLE_OF_2026.map((person) => (
                <div
                  key={person.id}
                  className="p-5 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-base font-bold text-white">{person.name}</h3>
                      <div className="text-xs text-purple-400 font-medium">
                        {person.role} · {person.country}
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-950 text-purple-300 border border-purple-800/60">
                      {person.domain}
                    </span>
                  </div>

                  <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 text-xs space-y-1">
                    <div className="font-semibold text-slate-300">2026 Historic Milestone</div>
                    <div className="text-slate-400 leading-relaxed">{person.achievement2026}</div>
                  </div>

                  <div className="text-xs text-slate-400">
                    <span className="font-semibold text-slate-300">Why It Matters:</span> {person.whyItMatters}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* 10. LIVE WEATHER & GEOGRAPHY */}
        {/* ==================================================================== */}
        {activeTab === 'weather' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white">Live Global Weather & Geography Engine</h2>
                <p className="text-xs text-slate-400">
                  Real-time meteorological observations and 7-day numerical forecasts powered by live Open-Meteo satellite feeds.
                </p>
              </div>

              {/* City Search Form */}
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Enter city (e.g. Quetta, Tokyo, London)..."
                  value={weatherCityInput}
                  onChange={(e) => setWeatherCityInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && fetchWeather(weatherCityInput)}
                  className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                />
                <button
                  onClick={() => fetchWeather(weatherCityInput)}
                  disabled={weatherLoading}
                  className="px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 font-semibold text-xs text-white disabled:opacity-50"
                >
                  {weatherLoading ? 'Fetching...' : 'Observe City'}
                </button>
              </div>
            </div>

            {/* Quick City Buttons */}
            <div className="flex flex-wrap gap-1.5 text-xs">
              {[
                'Quetta',
                'Khanozai',
                'Islamabad',
                'Karachi',
                'Peshawar',
                'London',
                'New York',
                'Tokyo',
                'Dubai',
                'Riyadh',
                'Paris',
                'Sydney'
              ].map(c => (
                <button
                  key={c}
                  onClick={() => {
                    setWeatherCityInput(c);
                    fetchWeather(c);
                  }}
                  className="px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 hover:border-cyan-600 text-slate-300 text-[11px]"
                >
                  {c}
                </button>
              ))}
            </div>

            {weatherError && (
              <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs">
                {weatherError}
              </div>
            )}

            {weatherData && (
              <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950/40 border border-slate-800 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                  <div>
                    <div className="text-xs text-cyan-400 uppercase tracking-wider font-bold">
                      Current Surface Meteorological Observation
                    </div>
                    <h3 className="text-2xl font-black text-white mt-0.5">
                      {weatherData.city}, {weatherData.country}
                    </h3>
                    <div className="text-xs text-slate-400 mt-1">
                      Lat: {weatherData.latitude}° · Lon: {weatherData.longitude}° · Elevation: {weatherData.elevation}m · Timezone: {weatherData.timezone}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-4xl font-extrabold font-mono tabular-nums text-white">
                      {weatherData.current?.temperature}°C
                    </div>
                    <div className="text-xs font-semibold text-cyan-300 mt-0.5">
                      {weatherData.current?.condition}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                    <div className="text-slate-400">Wind Velocity</div>
                    <div className="text-base font-bold font-mono text-white mt-1">
                      {weatherData.current?.windspeed} km/h
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                    <div className="text-slate-400">Wind Direction</div>
                    <div className="text-base font-bold font-mono text-white mt-1">
                      {weatherData.current?.winddirection}°
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                    <div className="text-slate-400">WMO Weather Code</div>
                    <div className="text-base font-bold font-mono text-cyan-400 mt-1">
                      Code {weatherData.current?.weathercode}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                    <div className="text-slate-400">Observation Time</div>
                    <div className="text-xs font-mono text-slate-300 mt-1 truncate">
                      {weatherData.current?.time}
                    </div>
                  </div>
                </div>

                {/* 7-Day Forecast */}
                {weatherData.forecast && (
                  <div className="space-y-3 pt-3 border-t border-slate-800">
                    <h4 className="text-xs uppercase tracking-wider font-bold text-slate-400">
                      7-Day Forecast Outlook
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2 text-xs">
                      {weatherData.forecast.dates.map((d: string, idx: number) => (
                        <div
                          key={d}
                          className="p-3 rounded-lg bg-slate-950/70 border border-slate-800 text-center space-y-1"
                        >
                          <div className="text-[11px] text-slate-400 font-mono">{d.slice(5)}</div>
                          <div className="font-bold text-white text-sm font-mono">
                            {weatherData.forecast.tempMax[idx]}°
                          </div>
                          <div className="text-[11px] text-slate-500 font-mono">
                            min {weatherData.forecast.tempMin[idx]}°
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ==================================================================== */}
        {/* 11. ASK WORLD INTELLIGENCE AI */}
        {/* ==================================================================== */}
        {activeTab === 'ask_ai' && (
          <div className="space-y-6 max-w-4xl mx-auto">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-950/80 border border-purple-800/70 text-purple-300 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" /> Multilingual Grounded Q&A Engine
              </div>
              <h2 className="text-2xl font-extrabold text-white">Ask PANEZAI World Intelligence</h2>
              <p className="text-xs text-slate-400 max-w-lg mx-auto">
                Query 2026 global events, country dossiers, scientific developments, or Pakistan/Balochistan affairs in English, Urdu, Pashto, or Arabic.
              </p>
            </div>

            {/* Input Box */}
            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="text-slate-400 font-medium">Select Output Language:</span>
                <div className="flex items-center gap-1">
                  {['English', 'Urdu', 'Pashto', 'Arabic'].map((lang) => (
                    <button
                      key={lang}
                      onClick={() => setAiLanguage(lang)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                        aiLanguage === lang
                          ? 'bg-purple-600 text-white'
                          : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative">
                <textarea
                  rows={3}
                  placeholder="Ask any question about 2026 events, international summits, country data, science breakthroughs, or Balochistan regional infrastructure..."
                  value={aiQuestion}
                  onChange={(e) => setAiQuestion(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleAskAi();
                    }
                  }}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="text-[11px] text-slate-500">
                  Press Enter to generate intelligence dossier
                </div>
                <button
                  onClick={() => handleAskAi()}
                  disabled={aiLoading || !aiQuestion.trim()}
                  className="flex items-center gap-2 px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 font-bold text-xs text-white shadow-lg shadow-purple-950/50 disabled:opacity-50"
                >
                  {aiLoading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Synthesizing...
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" /> Generate Intelligence
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Quick Sample Prompts */}
            <div className="space-y-2">
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Sample Intelligence Inquiries:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {[
                  'What are the major 2026 updates regarding CPEC-II and Gwadar Port in Balochistan?',
                  'Explain the new Formula 1 2026 technical engine regulations and 100% sustainable fuels.',
                  'Provide a breakdown of the 2026 FIFA World Cup host venues and tournament dates.',
                  'What scientific milestones were achieved in 2026 for solid-state batteries and CRISPR?'
                ].map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setAiQuestion(prompt);
                      handleAskAi(prompt);
                    }}
                    className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 hover:border-purple-600 text-left text-slate-300 text-xs transition-colors"
                  >
                    "{prompt}"
                  </button>
                ))}
              </div>
            </div>

            {/* AI Response Output */}
            {aiAnswer && (
              <div className="p-6 rounded-2xl bg-slate-900 border border-purple-800/60 space-y-5 animate-in fade-in duration-300 text-xs">
                <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-3">
                  <div>
                    <span className="text-[11px] uppercase tracking-wider font-bold text-purple-400">
                      Grounded 2026 Intelligence Briefing · {aiLanguage}
                    </span>
                    <h3 className="text-base font-bold text-white mt-1">Verified Analysis</h3>
                  </div>
                  <button
                    onClick={() => handleSpeech(aiAnswer.answer)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Read Aloud
                  </button>
                </div>

                <div className="text-slate-200 leading-relaxed text-sm whitespace-pre-wrap">
                  {aiAnswer.answer}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                  <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
                    <div className="font-bold text-slate-300 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-purple-400" /> Relevant 2026 Timelines
                    </div>
                    <ul className="list-disc list-inside text-slate-400 space-y-0.5">
                      {aiAnswer.keyDates.map((d, i) => (
                        <li key={i}>{d}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
                    <div className="font-bold text-slate-300 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Verified Sources & Citations
                    </div>
                    <ul className="list-disc list-inside text-slate-400 space-y-0.5">
                      {aiAnswer.verifiedSources.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
                  <div className="font-bold text-slate-300">Executive Key Takeaways:</div>
                  <ul className="list-disc list-inside text-slate-400 space-y-1">
                    {aiAnswer.keyTakeaways.map((k, i) => (
                      <li key={i}>{k}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
