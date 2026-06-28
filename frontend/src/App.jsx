import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import axios from 'axios';
import { UploadCloud, CheckCircle, XCircle, FileText, Briefcase } from 'lucide-react';

function App() {
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  // Drag & Drop Logic
  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles?.length > 0) {
      setFile(acceptedFiles[0]);
      setError('');
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
  });

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!file || !jobDescription) {
      setError('Please upload a resume and paste the job description.');
      return;
    }

    setError('');
    setLoading(true);
    setResult(null);

    const formData = new FormData();
    formData.append('resume', file);
    formData.append('jobDescription', jobDescription);

    try {
      const response = await axios.post('http://localhost:5000/api/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResult(response.data);
    } catch (err) {
      console.error(err);
      setError('Something went wrong. Please check if backend is running.');
    } finally {
      setLoading(false);
    }
  };

  // Circular Score Logic
  const getScoreColor = (score) => {
    if (score >= 75) return 'text-emerald-500';
    if (score >= 50) return 'text-amber-500';
    return 'text-rose-500';
  };

  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = result ? circumference - (result.score / 100) * circumference : circumference;

  return (
    // Modern Gradient Background with full height
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-fuchsia-50 p-4 md:p-8 font-sans text-slate-800 selection:bg-purple-200">
      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-10 mt-4">
          <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 mb-4 tracking-tight">
            Smart AI Resume Analyzer
          </h1>
          <p className="text-slate-500 font-medium">Beat the ATS with AI-powered insights</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          
          {/* LEFT SIDE: INPUT FORM (Glassmorphism Card) */}
          <div className="bg-white/70 backdrop-blur-xl p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/50">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-3 text-slate-700">
              <UploadCloud className="text-indigo-500 w-7 h-7" /> Upload Details
            </h2>
            
            <form onSubmit={handleAnalyze} className="space-y-6">
              
              {/* Drag & Drop Area */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-3">Resume (PDF only)</label>
                <div 
                  {...getRootProps()} 
                  className={`border-2 border-dashed p-8 rounded-2xl text-center cursor-pointer transition-all duration-300
                    ${isDragActive ? 'border-purple-500 bg-purple-50/50 scale-[1.02]' : 'border-slate-300 hover:border-indigo-400 bg-white/50'}`}
                >
                  <input {...getInputProps()} />
                  <UploadCloud className={`mx-auto h-12 w-12 mb-3 transition-colors duration-300 ${isDragActive ? 'text-purple-600' : 'text-slate-400'}`} />
                  {file ? (
                    <p className="text-base font-bold text-indigo-600 break-words">{file.name}</p>
                  ) : (
                    <div>
                      <p className="text-base text-slate-600 font-semibold mb-1">Drag & drop your PDF here</p>
                      <p className="text-sm text-slate-400">or click to browse files</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Job Description Area */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-3">Job Description</label>
                <div className="relative">
                  <Briefcase className="absolute top-4 left-4 text-slate-400 w-5 h-5" />
                  <textarea 
                    rows="6"
                    placeholder="Paste the target job description here..."
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    className="w-full bg-white/50 border border-slate-300 p-4 pl-12 rounded-2xl focus:ring-4 focus:ring-purple-500/20 focus:border-purple-500 outline-none transition-all resize-none shadow-inner"
                  ></textarea>
                </div>
              </div>

              {error && (
                <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm font-medium border border-red-100 flex items-center gap-2">
                  <XCircle className="w-4 h-4" /> {error}
                </div>
              )}

              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold py-4 rounded-xl hover:shadow-lg hover:shadow-purple-500/30 transition-all transform hover:-translate-y-0.5 disabled:transform-none disabled:opacity-70 disabled:shadow-none"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    Analyzing with AI...
                  </span>
                ) : 'Analyze Resume'}
              </button>
            </form>
          </div>

          {/* RIGHT SIDE: RESULTS */}
          <div className="bg-white/70 backdrop-blur-xl p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/50 min-h-[600px] flex flex-col">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-3 text-slate-700">
              <FileText className="text-purple-500 w-7 h-7" /> AI Feedback
            </h2>

            {/* Empty State */}
            {!result && !loading && (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-400 text-center space-y-4">
                <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mb-2">
                  <FileText className="w-10 h-10 text-slate-300" />
                </div>
                <p className="text-lg font-medium text-slate-500">Awaiting your resume</p>
                <p className="text-sm">Upload your PDF and JD to see the magic happen.</p>
              </div>
            )}

            {/* Loading State */}
            {loading && (
              <div className="flex-1 flex flex-col items-center justify-center text-purple-600 space-y-6">
                <div className="relative w-20 h-20">
                  <div className="absolute inset-0 border-4 border-purple-200 rounded-full"></div>
                  <div className="absolute inset-0 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
                </div>
                <p className="font-medium animate-pulse text-lg">Extracting & analyzing data...</p>
              </div>
            )}

            {/* Results State */}
            {result && !loading && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                
                {/* Circular Score Widget */}
                <div className="flex flex-col items-center justify-center p-6 bg-white rounded-2xl shadow-sm border border-slate-100">
                  <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">ATS Match Score</p>
                  
                  <div className="relative flex justify-center items-center">
                    <svg className="w-40 h-40 transform -rotate-90">
                      <circle cx="80" cy="80" r={radius} stroke="currentColor" strokeWidth="12" fill="transparent" className="text-slate-100" />
                      <circle 
                        cx="80" cy="80" r={radius} 
                        stroke="currentColor" strokeWidth="12" fill="transparent"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                        className={`${getScoreColor(result.score)} transition-all duration-1000 ease-out`} 
                      />
                    </svg>
                    <div className="absolute flex flex-col items-center justify-center">
                      <span className={`text-5xl font-black ${getScoreColor(result.score)}`}>{result.score}</span>
                      <span className="text-xl text-slate-400 font-bold">%</span>
                    </div>
                  </div>
                </div>

                {/* Skills Sections */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-emerald-50/50 p-5 rounded-2xl border border-emerald-100">
                    <h3 className="font-bold text-emerald-700 flex items-center gap-2 mb-3">
                      <CheckCircle className="w-5 h-5" /> Matched Skills
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {result.matched_skills?.length > 0 ? result.matched_skills.map((skill, i) => (
                        <span key={i} className="bg-emerald-100 text-emerald-800 px-3 py-1.5 rounded-lg text-sm font-semibold shadow-sm">
                          {skill}
                        </span>
                      )) : <span className="text-sm text-emerald-600/70">No exact matches found.</span>}
                    </div>
                  </div>

                  <div className="bg-rose-50/50 p-5 rounded-2xl border border-rose-100">
                    <h3 className="font-bold text-rose-700 flex items-center gap-2 mb-3">
                      <XCircle className="w-5 h-5" /> Missing Skills
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {result.missing_skills?.length > 0 ? result.missing_skills.map((skill, i) => (
                        <span key={i} className="bg-white text-rose-600 border border-rose-200 px-3 py-1.5 rounded-lg text-sm font-semibold shadow-sm">
                          {skill}
                        </span>
                      )) : <span className="text-sm text-rose-600/70">Looks good! No major missing skills.</span>}
                    </div>
                  </div>
                </div>

                {/* Feedback Section */}
                <div className="p-6 bg-gradient-to-br from-indigo-50 to-blue-50 rounded-2xl border border-indigo-100 relative overflow-hidden">
                  <div className="absolute -right-4 -top-4 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl"></div>
                  <h3 className="font-bold text-indigo-900 mb-3 text-lg relative z-10">AI Expert Feedback</h3>
                  <p className="text-indigo-800/80 leading-relaxed font-medium relative z-10">{result.feedback}</p>
                </div>

              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}

export default App;