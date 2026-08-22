import sys

with open('f2/src/components/M3_timeline.jsx', 'r') as f:
    content = f.read()

imports = [i for i in range(len(content)) if content.startswith('import React', i)]
if len(imports) > 1:
    content = content[:imports[0]] + content[imports[1]:]

func_idx = content.find('  // Add Activity Modal State')
if func_idx != -1:
    new_header = '''export default function TripTimelineScreen({ activeTripId, formatMoney }) {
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
        const res = await fetch(`http://localhost:5000/api/trips/${activeTripId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const tripData = await res.json();
          if (tripData.stops) {
            const timelineData = tripData.stops.map((s, index) => ({
              id: `day${index + 1}`,
              dayNum: index + 1,
              day: `Day ${index + 1}`,
              date: new Date(s.ArrivalDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
              city: `${s.CityName}, ${s.Country}`,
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
  const [editTime, setEditTime] = useState("");\n\n'''
    
    start_of_func = content.find('export default function TripTimelineScreen')
    if start_of_func != -1:
        content = content[:start_of_func] + new_header + content[func_idx:]
    else:
        # Fallback if export default is missing entirely
        content = content[:func_idx] + new_header + content[func_idx:]

with open('f2/src/components/M3_timeline.jsx', 'w') as f:
    f.write(content)
print('Fixed timeline')
