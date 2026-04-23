import { useState, useEffect } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Check, Edit2, Send, Loader2, MapPin, Smartphone, FileText, Image as ImageIcon } from 'lucide-react'

export default function ComplaintReview() {
  const { sessionId } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  const locationParams = useLocation()
  
  // Use location state data, or fallback to a mock matching the exact structure for direct visits
  const fallbackData = {
    photos: [{ url: "", description: "Pothole front view" }],
    location: {
      latitude: 28.6139,
      longitude: 77.2090,
      address: "Sector 4, Main Road",
      landmark: "Near City Mall",
      city: "New Delhi",
      state: "Delhi",
      pincode: "110001"
    },
    problem: {
      category: sessionId?.split('-')[0] || "Pothole",
      description: "There is a severe water pipeline leak in Sector 4 turning the road into a puddle. This needs immediate fixing as water is being wasted.",
      severity: "High"
    },
    department: {
      name: "Municipal Corporation",
      subDepartment: "Road Maintenance"
    },
    complaintFiler: {
      name: "Rajesh Kumar",
      phone: "9876543210",
      email: "rajesh@example.com",
      address: "123, Sector 3, Delhi",
      userId: "USR-12345"
    }
  }

  const data = locationParams.state?.complaintData || fallbackData

  const handleSubmit = async () => {
    setLoading(true)
    // Simulate final API submit
    await new Promise(r => setTimeout(r, 2000))
    const trackingId = `UE-${Date.now().toString(36).toUpperCase()}`
    navigate(`/success/${trackingId}`)
  }

  return (
    <section className="flex-1 flex flex-col items-center h-[calc(100vh-5.5rem)] bg-surface px-6 py-8 overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-4xl flex flex-col h-full bg-white rounded-3xl shadow-xl overflow-hidden border-4 border-white"
      >
        {/* Header */}
        <div className="bg-emerald-50 border-b border-emerald-100 p-8 flex items-center justify-between">
          <div>
            <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-800 px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider mb-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse" />
              Data Synced Successfully
            </div>
            <h2 className="text-3xl font-display font-extrabold text-slate-800">
              Review Your Complaint
            </h2>
          </div>
          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm">
            <Smartphone className="w-8 h-8 text-emerald-600" />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 lg:p-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Left Column */}
            <div className="space-y-6">
              <DataCard icon={FileText} label="Category / Dept" value={`${data.problem.category} (${data.department?.name || 'Unknown'})`} />
              <DataCard icon={Smartphone} label="Contact" value={`${data.complaintFiler.name} • ${data.complaintFiler.phone}`} />
              <DataCard icon={MapPin} label="Location GPS" value={`${data.location.latitude}°, ${data.location.longitude}° (${data.location.address})`} />
              
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                <div className="flex items-center gap-2 text-slate-500 font-semibold mb-3">
                  <ImageIcon className="w-5 h-5" /> Evidence
                </div>
                <div className="flex gap-4 overflow-x-auto">
                  {data.photos && data.photos.length > 0 ? (
                    data.photos.map((img, idx) => (
                      img.url ? (
                        <img key={idx} src={img.url} alt={img.description || 'Evidence'} className="w-24 h-24 object-cover rounded-xl border border-slate-200" />
                      ) : (
                        <div key={idx} className="w-24 h-24 bg-slate-200 rounded-xl flex flex-col items-center justify-center border-2 border-dashed border-slate-300 text-slate-400 text-xs text-center p-2">
                          <span>IMG_{idx+1}</span>
                          <span className="truncate w-full mt-1">{img.description}</span>
                        </div>
                      )
                    ))
                  ) : (
                    <div className="w-24 h-24 bg-slate-200 rounded-xl flex items-center justify-center border-2 border-dashed border-slate-300 text-slate-400">
                      No Photo
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-6 h-full flex flex-col">
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex-1">
                <div className="text-slate-500 font-semibold mb-3">Description</div>
                <p className="text-xl text-slate-800 leading-relaxed font-medium">
                  "{data.problem.description}"
                </p>
              </div>

              <div className="bg-rose-50 p-6 rounded-2xl border border-rose-100">
                <div className="text-rose-500 font-semibold mb-1">Priority Mapping</div>
                <p className="text-2xl text-rose-700 font-bold">{data.problem.severity}</p>
              </div>
            </div>

          </div>
        </div>

        {/* Footer Actions */}
        <div className="bg-slate-50 p-8 flex items-center justify-end gap-6 border-t border-slate-100">
          <button 
            onClick={() => navigate(-1)}
            className="px-8 py-5 rounded-2xl border-2 border-slate-200 text-slate-600 font-bold text-xl hover:bg-slate-100 hover:text-slate-800 transition-colors flex items-center gap-2"
          >
            <Edit2 className="w-6 h-6" /> Edit Form
          </button>
          
          <button 
            onClick={handleSubmit}
            disabled={loading}
            className="px-10 py-5 rounded-2xl bg-assam-blue text-white font-bold text-xl hover:bg-blue-800 transition-colors shadow-lg hover:shadow-xl hover:shadow-blue-900/20 flex items-center gap-3 disabled:opacity-75"
          >
            {loading ? (
              <Loader2 className="w-7 h-7 animate-spin" />
            ) : (
              <Check className="w-7 h-7" />
            )}
            Confirm & Submit
          </button>
        </div>

      </motion.div>
    </section>
  )
}

function DataCard({ icon: Icon, label, value }) {
  return (
    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex items-start gap-4">
      <div className="p-3 bg-white rounded-xl shadow-sm text-assam-blue mt-1 shrink-0">
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <h4 className="text-slate-500 font-semibold mb-1">{label}</h4>
        <p className="text-xl text-slate-800 font-bold uppercase">{value}</p>
      </div>
    </div>
  )
}
