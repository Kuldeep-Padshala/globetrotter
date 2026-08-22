const fs = require('fs');
let content = fs.readFileSync('f2/src/components/M3_timeline.jsx', 'utf8');

// fix imports
const imports = [];
let idx = content.indexOf('import React');
while (idx !== -1) {
  imports.push(idx);
  idx = content.indexOf('import React', idx + 1);
}
if (imports.length > 1) {
  content = content.substring(0, imports[0]) + content.substring(imports[1]);
}

const funcIdx = content.indexOf('  // Add Activity Modal State');
if (funcIdx !== -1) {
  const newHeader = `export default function TripTimelineScreen({ activeTripId, formatMoney }) {
  const [viewMode, setViewMode] = useState("timeline"); // "timeline" | "calendar" | "map"
  const [weatherMode, setWeatherMode] = useState("sunny"); // 'sunny' | 'rain' | 'snow'
  const [expandedDays, setExpandedDays] = useState(["day1", "day2"]);
  const [itinerary, setItinerary] = useState(INITIAL_ITINERARY);
  const [selectedCalendarDate, setSelectedCalendarDate] = useState("Sep 12, 2026");
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    const fetchItinerary = async () => {
      if (!activeTripId) { setLoading(false); return; }
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(\`http://localhost:5000/api/trips/\${activeTripId}\`, {
          headers: { 'Authorization': \`Bearer \${token}\` }
        });
        if (res.ok) {
          const tripData = await res.json();
          if (tripData.stops) {
            const timelineData = tripData.stops.map((s, index) => ({
              id: \`day\${index + 1}\`,
              dayNum: index + 1,
              day: \`Day \${index + 1}\`,
              date: new Date(s.ArrivalDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
              city: \`\${s.CityName}, \${s.Country}\`,
              cityPhoto: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=600&q=80",
              transitInfo: s.Notes || "",
              activities: []
            }));
            setItinerary(timelineData);
            if (timelineData.length > 0) {
              setExpandedDays([timelineData[0].id]);
              setSelectedCalendarDate(timelineData[0].date);
            }
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchItinerary();
  }, [activeTripId]);

  // Edit Modal State
  const [editingActivity, setEditingActivity] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editTime, setEditTime] = useState("");\n\n`;
  
  const startOfFunc = content.indexOf('export default function TripTimelineScreen');
  if (startOfFunc !== -1) {
    content = content.substring(0, startOfFunc) + newHeader + content.substring(funcIdx);
  } else {
    const insertPos = content.indexOf('const INITIAL_ITINERARY = [];') + 'const INITIAL_ITINERARY = [];'.length;
    content = content.substring(0, insertPos) + '\n\n' + newHeader + content.substring(funcIdx);
  }
}

fs.writeFileSync('f2/src/components/M3_timeline.jsx', content, 'utf8');
console.log('Fixed timeline');
