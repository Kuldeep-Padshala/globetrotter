const fs = require('fs');
let code = fs.readFileSync('f2/src/components/M2_itinerary_view.jsx', 'utf8');

const newHeader = `export default function M2ItineraryView({ activeTripId, onEditMode, currency = '$' }) {
  const [viewMode, setViewMode] = useState('timeline');
  const [selectedDate, setSelectedDate] = useState(new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }));
  const [trip, setTrip] = useState({ Name: 'Your Trip', StartDate: new Date(), EndDate: new Date(), stops: [] });
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    const fetchTrip = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!activeTripId) { setLoading(false); return; }
        const res = await fetch(\`http://localhost:5000/api/trips/\${activeTripId}\`, {
          headers: { 'Authorization': \`Bearer \${token}\` }
        });
        if (res.ok) {
          const data = await res.json();
          setTrip(data);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchTrip();
  }, [activeTripId]);

  const selectedDayData = MOCK_TIMELINE.find(d => d.date === selectedDate);`;

code = code.replace(/export default function M2ItineraryView[\s\S]*?const selectedDayData = MOCK_TIMELINE\.find\(d => d\.date === selectedDate\);/, newHeader);

code = code.replace(
  /<motion\.h1[^>]*>[\s\S]*?European Grand Tour 2026[\s\S]*?<\/motion\.h1>/,
  '<motion.h1 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }} className="text-3xl font-medium tracking-tight text-text-primary transition-colors">{trip.Name}</motion.h1>'
);

code = code.replace(
  /10 DAYS • 2 CITIES/g,
  '{trip.stops ? trip.stops.length : 0} CITIES'
);

fs.writeFileSync('f2/src/components/M2_itinerary_view.jsx', code);
console.log('done');
