import React, { useState, useRef, useEffect } from 'react';
import { Check, Download, FileText, Mail, Phone, ShieldCheck, PenTool, Lock, Loader2 } from 'lucide-react';

// Export interface for use in AdminDashboard and App
export interface ProposalData {
  id: string;
  clientName: string;
  phone: string;
  email: string;
  date: string;
  selectedPlan: string;
  signature: string;
  submittedAt: string;
}

interface MaintenancePlan {
  id: string;
  name: string;
  price: string;
  features: string;
}

interface OrderConfirmationFormProps {
  initialData?: ProposalData;
  readOnly?: boolean;
}

declare global {
  interface Window {
    html2pdf: any;
  }
}

// Custom StackRover Logo Component
// Converted to Image Data URI to ensure it renders correctly in html2canvas/PDF
const StackRoverLogo: React.FC<{ className?: string }> = ({ className }) => {
  // SVG content with fill updated to white (#ffffff)
  const svgString = `
    <svg width="1434" height="1134" viewBox="0 0 1434 1134" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M7 755V1097H269.187L167.412 964.195L7 755Z" fill="#ffffff"/>
      <path d="M640.627 641.786L534.996 505.611L393.667 323.397L248.443 136.178H440.885L585.458 323.397H758.104L613.529 136.178L508.385 0H7V47.8183L75.4744 136.178L220.698 323.397L362.026 505.611L467.657 641.786L716.727 962.762H528.019L280.734 641.786L175.589 505.611L35.2341 323.397L7 286.728V510.62L108.089 641.786L355.536 962.762L458.895 1097H993.705L889.534 962.762L640.627 641.786Z" fill="#ffffff"/>
      <path d="M1348.06 136.178C1294.93 60.7407 1210.32 8.88453 1113.44 0H671.475L776.111 136.178H1083.08C1184.97 136.178 1267.65 218.884 1267.65 320.976C1267.65 321.784 1267.65 322.59 1267.65 323.559C1266.35 424.358 1184.16 505.773 1083.08 505.773H722.339L826.977 641.948L1073.55 962.924L1176.57 1097H1348.38L1245.36 962.924L998.787 641.948H1139.27C1146.7 640.655 1153.97 639.205 1161.07 637.428C1239.23 618.044 1306.24 570.388 1350.48 505.773C1386.01 453.92 1406.84 391.081 1407 323.559V322.751C1407 253.29 1385.2 189.001 1348.06 136.34V136.178Z" fill="#ffffff"/>
    </svg>
  `;
  
  const imgSrc = `data:image/svg+xml;utf8,${encodeURIComponent(svgString)}`;

  return <img src={imgSrc} alt="StackRover Logo" className={className} />;
};

const OrderConfirmationForm: React.FC<OrderConfirmationFormProps> = ({ initialData, readOnly = false }) => {
  const [clientName, setClientName] = useState(initialData?.clientName || '');
  const [signature, setSignature] = useState(initialData?.signature || '');
  const [date, setDate] = useState(initialData?.date || new Date().toISOString().split('T')[0]);
  const [phone, setPhone] = useState(initialData?.phone || '');
  const [email, setEmail] = useState(initialData?.email || '');
  const [selectedPlan, setSelectedPlan] = useState<string>(initialData?.selectedPlan || 'none');
  const [isDrawing, setIsDrawing] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lastInputPos = useRef<{ x: number; y: number } | null>(null);
  const currentPathStart = useRef<{ x: number; y: number } | null>(null);

  const plans: MaintenancePlan[] = [
    { id: 'basic', name: 'Basic', price: '৳1,500/year', features: '2 check-ups/yr + bug fixing' },
    { id: 'premium', name: 'Premium', price: '৳3,000/year', features: '5 check-ups/yr + bug fixing' },
    { id: 'pro', name: 'Pro', price: '৳10,000/year', features: 'Monthly check-ups + priority support' },
    { id: 'none', name: 'No Plan', price: 'N/A', features: 'No maintenance plan required now' },
  ];

  const handleDownload = async () => {
    if (!readOnly) {
      if (!clientName || !signature) {
        alert("Please fill in your name and sign the document before downloading.");
        return;
      }

      // Simulate Form Submission (Save to LocalStorage)
      try {
        const submission: ProposalData = {
          id: crypto.randomUUID(),
          clientName,
          phone,
          email,
          date,
          selectedPlan,
          signature,
          submittedAt: new Date().toISOString()
        };

        const existingData = localStorage.getItem('stackrover_proposals');
        const proposals = existingData ? JSON.parse(existingData) : [];
        proposals.push(submission);
        localStorage.setItem('stackrover_proposals', JSON.stringify(proposals));
      } catch (error) {
        console.error("Failed to save proposal", error);
      }
    }

    // Scroll to top to ensure html2canvas captures from (0,0)
    window.scrollTo(0, 0);
    setIsDownloading(true);

    // Wait for state update and layout reflow
    await new Promise(resolve => setTimeout(resolve, 500));

    const element = document.getElementById('proposal-container');
    
    // Config tuned for A4 perfect fit
    const opt = {
      margin: 0, // We handle margins via CSS padding
      filename: `StackRover_Proposal_${clientName.replace(/\s+/g, '_') || 'Client'}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { 
        scale: 2, 
        useCORS: true, 
        logging: false, 
        scrollY: 0,
        x: 0,
        y: 0,
        windowWidth: 794, // 794px is standard A4 width at 96 DPI
      },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: ['css', 'legacy'] }
    };

    try {
      if (window.html2pdf) {
        await window.html2pdf().set(opt).from(element).save();
      } else {
        window.print();
      }
    } catch (e) {
      console.error('PDF Download Error:', e);
      window.print();
    } finally {
      setIsDownloading(false);
    }
  };

  const getCoordinates = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return { x: 0, y: 0 };
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    
    if (rect.width === 0 || rect.height === 0) return { x: 0, y: 0 };

    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  };

  const startDrawing = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (readOnly) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.setPointerCapture(e.pointerId);
    
    setIsDrawing(true);
    const pos = getCoordinates(e);
    
    lastInputPos.current = pos;
    currentPathStart.current = pos;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      const rect = canvas.getBoundingClientRect();
      const scale = canvas.width / rect.width;
      
      ctx.lineWidth = 2.5 * scale; 
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#0f172a';
      
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, ctx.lineWidth / 2, 0, Math.PI * 2);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y);
    }
  };

  const draw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (readOnly || !isDrawing || !lastInputPos.current || !currentPathStart.current) return;
    
    const pos = getCoordinates(e);
    const ctx = canvasRef.current?.getContext('2d');
    
    if (ctx) {
      const dist = Math.hypot(pos.x - lastInputPos.current.x, pos.y - lastInputPos.current.y);
      if (dist < 2) return;

      const midPoint = {
        x: (lastInputPos.current.x + pos.x) / 2,
        y: (lastInputPos.current.y + pos.y) / 2
      };

      ctx.beginPath();
      ctx.moveTo(currentPathStart.current.x, currentPathStart.current.y);
      ctx.quadraticCurveTo(lastInputPos.current.x, lastInputPos.current.y, midPoint.x, midPoint.y);
      ctx.stroke();

      lastInputPos.current = pos;
      currentPathStart.current = midPoint;
    }
  };

  const stopDrawing = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.releasePointerCapture(e.pointerId);
    }

    if (isDrawing) {
      const ctx = canvas?.getContext('2d');
      if (ctx && lastInputPos.current && currentPathStart.current) {
        ctx.beginPath();
        ctx.moveTo(currentPathStart.current.x, currentPathStart.current.y);
        ctx.lineTo(lastInputPos.current.x, lastInputPos.current.y);
        ctx.stroke();
      }

      setIsDrawing(false);
      if (canvas) {
        setSignature(canvas.toDataURL());
      }
    }
  };

  const clearSignature = () => {
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx && canvasRef.current) {
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
    setSignature('');
    lastInputPos.current = null;
    currentPathStart.current = null;
  };

  // Logic to determine when to show the static image instead of the canvas
  // We only show the image when downloading or in readonly mode to prevent "ghosting" / duplicate lines while drawing
  const showStaticSignature = (readOnly || isDownloading) && signature;

  return (
    <div 
      id="proposal-container" 
      className={`bg-white 
        ${isDownloading 
          ? 'w-[794px] mx-auto shadow-none rounded-none' // Explicit pixel width for A4
          : 'w-full max-w-[210mm] shadow-2xl rounded-xl mx-auto transition-all duration-200'
        } 
        ${readOnly ? 'opacity-95' : ''} 
        overflow-hidden`
      }
    >
      
      {/* Admin View Banner - Hidden in PDF */}
      {readOnly && (
        <div data-html2canvas-ignore="true" className="bg-amber-100 text-amber-800 px-6 py-2 text-sm font-medium text-center border-b border-amber-200 print:hidden flex items-center justify-center gap-2">
          <Lock className="w-4 h-4" />
          Admin View - Read Only Mode
        </div>
      )}

      {/* Header Branding */}
      <div className={`bg-slate-900 text-white flex justify-between items-center
        ${isDownloading ? 'px-8 py-6 flex-row' : 'p-6 sm:p-12 flex-col sm:flex-row'} gap-6 sm:gap-0`}>
          <div>
            <div className="flex items-center gap-3 mb-2">
              {/* Replaced Globe with Custom Logo */}
              <StackRoverLogo className="w-8 h-8" />
              <h1 className="text-2xl font-bold tracking-tight">StackRover</h1>
            </div>
            <p className="text-slate-400 text-sm">Web Development & Digital Solutions</p>
          </div>
          <div className={`w-full sm:w-auto border-t border-slate-700/50 pt-6 sm:pt-0 sm:border-none ${isDownloading ? 'text-right border-none pt-0 w-auto' : 'text-left sm:text-right'}`}>
             <h2 className="text-xl font-semibold text-indigo-400 uppercase tracking-wider">Order Confirmation</h2>
             <p className="text-slate-400 text-sm mt-1">Ref: SR-NUMAN-NOV25</p>
          </div>
      </div>

      <div className={`${isDownloading ? 'p-8 space-y-4' : 'p-8 sm:p-12 space-y-6'}`}>
        
        {/* Project Info Header */}
        <div className={`border-b border-slate-200 ${isDownloading ? 'pb-4' : 'pb-6'}`}>
          <h1 className="text-3xl font-bold text-slate-800 mb-2">Numan Trading Corporation</h1>
          <h2 className="text-lg text-slate-600 font-medium">Website Development Project & Acceptance Form</h2>
          
          <div className={`mt-4 grid gap-4 text-sm text-slate-600 bg-slate-50 border border-slate-100 rounded-lg ${isDownloading ? 'p-3 grid-cols-2' : 'p-4 grid-cols-1 md:grid-cols-2'}`}>
            <div className="flex flex-col gap-1">
              <span className="font-semibold text-slate-900">Original Proposal Date:</span> 
              <span>November 15, 2025</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-semibold text-slate-900">Confirmation Date:</span>
              <span className={isDownloading ? 'hidden' : 'block'}>
                <input 
                  type="date" 
                  value={date} 
                  onChange={(e) => setDate(e.target.value)}
                  disabled={readOnly}
                  className="bg-white border border-slate-300 rounded px-2 py-1 text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none disabled:bg-transparent disabled:border-none disabled:p-0"
                />
              </span>
              <span className={isDownloading ? 'block' : 'hidden'}>{date}</span>
            </div>
          </div>
          
          <p className={`${isDownloading ? 'mt-4' : 'mt-6'} text-slate-700 leading-relaxed`}>
            Thank you for choosing <strong>StackRover</strong>! We are excited to build your professional business website.
          </p>
        </div>

        {/* Scope Section */}
        <section className="break-inside-avoid">
          <div className="flex items-center gap-2 mb-2">
            <FileText className="w-5 h-5 text-indigo-600" />
            <h3 className="text-xl font-bold text-slate-800">Final Agreed Scope</h3>
          </div>
          <div className={`bg-slate-50 rounded-lg border border-slate-100 ${isDownloading ? 'p-4' : 'p-6'}`}>
            <ul className={`grid gap-2 text-slate-700 text-sm ${isDownloading ? 'grid-cols-2' : 'grid-cols-1 md:grid-cols-2'}`}>
              {[
                "All pages (Landing, Services, About, etc.)",
                "Full Backend + Custom CMS Admin Panel",
                "Product & Category Management",
                "Inquiry Dashboard",
                "Professional Content Writing + On-Page SEO",
                "Logo + Visiting Card + Branding Kit",
                "Stock/AI Images",
                "Full Source Code Ownership",
                "Deployment + Training"
              ].map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <div className="mt-1 min-w-[16px]"><Check className="w-4 h-4 text-green-500" /></div>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Pricing Section */}
        <section className="break-inside-avoid">
          <h3 className="text-xl font-bold text-slate-800 mb-2">Final Pricing Structure</h3>
          <div className="overflow-hidden rounded-lg border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className={`px-6 text-left text-xs font-medium text-slate-500 uppercase tracking-wider ${isDownloading ? 'py-2' : 'py-3'}`}>Description</th>
                  <th className={`px-6 text-right text-xs font-medium text-slate-500 uppercase tracking-wider ${isDownloading ? 'py-2' : 'py-3'}`}>Amount (BDT)</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200 text-sm text-slate-700">
                <tr><td className={`px-6 ${isDownloading ? 'py-2' : 'py-3'}`}>Frontend Development</td><td className={`px-6 text-right ${isDownloading ? 'py-2' : 'py-3'}`}>26,500</td></tr>
                <tr><td className={`px-6 ${isDownloading ? 'py-2' : 'py-3'}`}>Backend Development</td><td className={`px-6 text-right ${isDownloading ? 'py-2' : 'py-3'}`}>23,000</td></tr>
                <tr><td className={`px-6 ${isDownloading ? 'py-2' : 'py-3'}`}>Branding & Media</td><td className={`px-6 text-right ${isDownloading ? 'py-2' : 'py-3'}`}>11,500</td></tr>
                <tr><td className={`px-6 ${isDownloading ? 'py-2' : 'py-3'}`}>SEO & Content Writing</td><td className={`px-6 text-right ${isDownloading ? 'py-2' : 'py-3'}`}>10,000</td></tr>
                <tr className="bg-slate-50 font-medium text-slate-900">
                  <td className={`px-6 ${isDownloading ? 'py-2' : 'py-3'}`}>Subtotal</td>
                  <td className={`px-6 text-right ${isDownloading ? 'py-2' : 'py-3'}`}>71,000</td>
                </tr>
                <tr className="text-green-600 font-medium">
                  <td className={`px-6 ${isDownloading ? 'py-2' : 'py-3'}`}>Special Discount</td>
                  <td className={`px-6 text-right ${isDownloading ? 'py-2' : 'py-3'}`}>-5,000</td>
                </tr>
                <tr className="bg-indigo-50 text-indigo-900 font-bold text-base">
                  <td className={`px-6 ${isDownloading ? 'py-3' : 'py-4'}`}>Total Project Cost</td>
                  <td className={`px-6 text-right ${isDownloading ? 'py-3' : 'py-4'}`}>৳66,000</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-1 text-xs text-slate-500 text-right uppercase tracking-wide">
            Sixty-Six Thousand Taka Only • No hidden fees • Full Ownership
          </p>
        </section>

        {/* Milestones */}
        <section className="break-inside-avoid">
          <h3 className="text-xl font-bold text-slate-800 mb-2">Payment Milestones</h3>
          <div className="overflow-hidden rounded-lg border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className={`px-4 text-left text-xs font-medium text-slate-500 uppercase ${isDownloading ? 'py-2' : 'py-3'}`}>Milestone</th>
                  <th className={`px-4 text-center text-xs font-medium text-slate-500 uppercase ${isDownloading ? 'py-2' : 'py-3'}`}>%</th>
                  <th className={`px-4 text-right text-xs font-medium text-slate-500 uppercase ${isDownloading ? 'py-2' : 'py-3'}`}>Amount</th>
                  <th className={`px-4 text-left text-xs font-medium text-slate-500 uppercase hidden sm:table-cell ${isDownloading ? 'py-2' : 'py-3'}`}>Trigger</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200 text-sm text-slate-700">
                <tr>
                  <td className={`px-4 font-medium ${isDownloading ? 'py-2' : 'py-3'}`}>1. Advance Payment</td>
                  <td className={`px-4 text-center ${isDownloading ? 'py-2' : 'py-3'}`}>25%</td>
                  <td className={`px-4 text-right font-medium ${isDownloading ? 'py-2' : 'py-3'}`}>৳16,500</td>
                  <td className={`px-4 text-slate-500 hidden sm:table-cell ${isDownloading ? 'py-2' : 'py-3'}`}>Immediately after signing</td>
                </tr>
                <tr>
                  <td className={`px-4 font-medium ${isDownloading ? 'py-2' : 'py-3'}`}>2. Design + 50% Dev</td>
                  <td className={`px-4 text-center ${isDownloading ? 'py-2' : 'py-3'}`}>40%</td>
                  <td className={`px-4 text-right font-medium ${isDownloading ? 'py-2' : 'py-3'}`}>৳26,400</td>
                  <td className={`px-4 text-slate-500 hidden sm:table-cell ${isDownloading ? 'py-2' : 'py-3'}`}>Approval & Live Demo</td>
                </tr>
                <tr>
                  <td className={`px-4 font-medium ${isDownloading ? 'py-2' : 'py-3'}`}>3. Final Balance</td>
                  <td className={`px-4 text-center ${isDownloading ? 'py-2' : 'py-3'}`}>35%</td>
                  <td className={`px-4 text-right font-medium ${isDownloading ? 'py-2' : 'py-3'}`}>৳23,100</td>
                  <td className={`px-4 text-slate-500 hidden sm:table-cell ${isDownloading ? 'py-2' : 'py-3'}`}>Go Live + Training</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <div className={`grid gap-8 break-inside-avoid ${isDownloading ? 'grid-cols-2' : 'grid-cols-1 md:grid-cols-2'}`}>
          {/* Support */}
          <section className={`bg-blue-50 rounded-lg border border-blue-100 ${isDownloading ? 'p-4' : 'p-6'}`}>
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck className="w-5 h-5 text-blue-600" />
              <h3 className="font-bold text-slate-800">Free Post-Launch Support</h3>
            </div>
            <p className="text-sm font-semibold text-blue-900 mb-2">3 Months Included</p>
            <ul className="text-sm text-slate-700 space-y-2">
              <li className="flex gap-2"><div className="mt-1 min-w-[6px] h-[6px] rounded-full bg-blue-400" /> Unlimited bug fixes</li>
              <li className="flex gap-2"><div className="mt-1 min-w-[6px] h-[6px] rounded-full bg-blue-400" /> Minor UI/UX adjustments</li>
            </ul>
          </section>

          {/* Maintenance Plans */}
          <section>
            <h3 className="font-bold text-slate-800 mb-3">Yearly Maintenance (Optional)</h3>
            <div className="space-y-2">
              {plans.map((plan) => (
                <label 
                  key={plan.id} 
                  className={`flex items-center rounded-lg border transition-all ${
                    selectedPlan === plan.id 
                      ? 'border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500' 
                      : 'border-slate-200'
                  } ${!readOnly ? 'cursor-pointer hover:bg-slate-50' : 'cursor-default'} 
                  ${isDownloading ? 'p-2' : 'p-3'}
                  `}
                >
                  <input
                    type="radio"
                    name="maintenance"
                    value={plan.id}
                    checked={selectedPlan === plan.id}
                    onChange={(e) => !readOnly && setSelectedPlan(e.target.value)}
                    disabled={readOnly}
                    className={`w-4 h-4 text-indigo-600 border-slate-300 focus:ring-indigo-500 ${isDownloading ? 'hidden' : ''}`}
                  />
                  <div className={`text-sm flex-1 ${!isDownloading ? 'ml-3' : ''}`}>
                    <span className="font-medium text-slate-900 block sm:inline">{plan.name} </span>
                    <span className="text-slate-500"> - {plan.price}</span>
                    <div className="text-xs text-slate-400 mt-0.5">{plan.features}</div>
                  </div>
                  {selectedPlan === plan.id && <Check className="w-5 h-5 text-indigo-600 ml-auto" />}
                </label>
              ))}
            </div>
          </section>
        </div>

        {/* Acceptance Form */}
        <section className={`border-t-2 border-slate-100 ${isDownloading ? 'pt-4' : 'pt-8'}`}>
          <div className="break-inside-avoid">
            <h3 className="text-2xl font-bold text-slate-900 mb-2">Acceptance & Authorization</h3>
            <p className="text-slate-700 mb-6 text-sm">
              I/We accept the scope, pricing of <strong className="text-slate-900">৳66,000</strong>, payment terms, and support conditions mentioned above.
            </p>
          </div>

          <div className={`grid gap-x-8 gap-y-6 break-inside-avoid ${isDownloading ? 'mb-4 grid-cols-2' : 'mb-8 grid-cols-1 md:grid-cols-2'}`}>
            
            {/* Client Name */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-500 uppercase">Client Name</label>
              <input
                type="text"
                placeholder="Enter full name"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                disabled={readOnly}
                className={`w-full border-b-2 border-slate-200 bg-transparent text-slate-900 focus:border-indigo-600 focus:outline-none placeholder:text-slate-300 disabled:border-slate-100 disabled:text-slate-700 ${isDownloading ? 'py-1 font-bold' : 'py-2'}`}
              />
            </div>

            {/* Company (Fixed) */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-500 uppercase">Company</label>
              <div className={`w-full border-b-2 border-slate-200 text-slate-900 ${isDownloading ? 'py-1' : 'py-2'}`}>
                Numan Trading Corporation
              </div>
            </div>

            {/* Phone */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-500 uppercase flex items-center gap-1">
                <Phone className={`w-3 h-3 ${isDownloading ? 'hidden' : ''}`} /> Phone
              </label>
              <input
                type="tel"
                placeholder="Enter phone number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={readOnly}
                className={`w-full border-b-2 border-slate-200 bg-transparent text-slate-900 focus:border-indigo-600 focus:outline-none placeholder:text-slate-300 disabled:border-slate-100 disabled:text-slate-700 ${isDownloading ? 'py-1' : 'py-2'}`}
              />
            </div>

            {/* Email */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-500 uppercase flex items-center gap-1">
                <Mail className={`w-3 h-3 ${isDownloading ? 'hidden' : ''}`} /> Email
              </label>
              <input
                type="email"
                placeholder="Enter email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={readOnly}
                className={`w-full border-b-2 border-slate-200 bg-transparent text-slate-900 focus:border-indigo-600 focus:outline-none placeholder:text-slate-300 disabled:border-slate-100 disabled:text-slate-700 ${isDownloading ? 'py-1' : 'py-2'}`}
              />
            </div>

             {/* Date */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-500 uppercase">Date</label>
              <div className={`w-full border-b-2 border-slate-200 text-slate-900 ${isDownloading ? 'py-1' : 'py-2'}`}>
                  <input 
                    type="date" 
                    value={date} 
                    onChange={(e) => setDate(e.target.value)}
                    disabled={readOnly}
                    className={`bg-transparent w-full text-slate-900 outline-none disabled:bg-transparent ${isDownloading ? 'hidden' : ''}`}
                  />
                  <span className={isDownloading ? 'block' : 'hidden'}>{date}</span>
              </div>
            </div>
          </div>

          {/* Signature Area with Canvas - Full Width */}
           <div className="space-y-2 break-inside-avoid">
              <div className="flex justify-between items-center mb-1">
                <label className="block text-xs font-semibold text-slate-500 uppercase flex items-center gap-1">
                  Authorized Signature <PenTool className={`w-3 h-3 ${isDownloading ? 'hidden' : ''}`} />
                </label>
                {signature && !readOnly && !isDownloading && (
                  <button 
                    onClick={clearSignature} 
                    data-html2canvas-ignore="true"
                    className="text-xs text-red-500 hover:text-red-700 underline font-medium"
                    type="button"
                  >
                    Clear Signature
                  </button>
                )}
              </div>
              
              <div className={`border-2 border-dashed ${readOnly || isDownloading ? 'border-transparent' : 'border-slate-300 hover:border-indigo-400'} bg-slate-50/30 relative rounded-xl overflow-hidden group select-none transition-colors h-40`}>
                 
                 {/* Canvas for Drawing - Only visible when NOT downloading and NOT readonly */}
                 <canvas
                   ref={canvasRef}
                   width={1000}
                   height={400}
                   className={`w-full h-full touch-none z-10 relative block ${readOnly || isDownloading ? 'hidden' : 'cursor-crosshair'}`}
                   onPointerDown={startDrawing}
                   onPointerMove={draw}
                   onPointerUp={stopDrawing}
                   onPointerCancel={stopDrawing}
                 />

                 {/* Image for Display/PDF - Only visible when downloading or readonly */}
                 {showStaticSignature && (
                    <img 
                      src={signature} 
                      alt="Client Signature" 
                      className={`block absolute inset-0 w-full h-full object-contain object-left pointer-events-none`} 
                    />
                 )}

                 {/* Placeholder Text */}
                 {!isDrawing && !signature && !isDownloading && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-slate-300">
                        <PenTool className="w-8 h-8 mb-3 opacity-20" />
                        <span className="font-signature text-3xl opacity-50">Sign here</span>
                    </div>
                 )}
              </div>
              {!readOnly && !isDownloading && <p className="text-[10px] text-slate-400 text-center">Use your finger or mouse to sign in the box above</p>}
            </div>
        </section>

        {/* Footer info for print */}
        <section className={`bg-slate-50 rounded-lg text-sm text-slate-600 border border-slate-100 break-inside-avoid ${isDownloading ? 'p-4' : 'p-6'}`}>
          <p className="mb-2">
            As soon as we receive this <strong>signed form</strong> and the <strong>advance of ৳16,500</strong>, we will start the project within 24–48 hours.
          </p>
          <div className="mt-4 pt-4 border-t border-slate-200 flex justify-between items-end">
            <div>
              <p className="font-bold text-slate-800">StackRover Team</p>
              <p>Dhaka, Bangladesh</p>
            </div>
            <div className="text-right">
              <p>stackrover.com</p>
            </div>
          </div>
        </section>
      </div>

      {/* Floating Action Bar (Hidden when printing/downloading) */}
      <div data-html2canvas-ignore="true" className="sticky bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-4 flex justify-between items-center sm:px-12 z-50">
        <div className="text-sm text-slate-500 hidden sm:block">
          {readOnly ? 'Admin Mode: View & Download Only' : 'Please fill all details before downloading.'}
        </div>
        <div className="flex gap-4 ml-auto w-full sm:w-auto">
          {readOnly && (
             <button 
                onClick={() => window.location.href = '?page=admin'}
                className="hidden sm:flex px-4 py-3 text-slate-600 font-medium hover:text-slate-900"
             >
                Back to Dashboard
             </button>
          )}
          <button 
            onClick={handleDownload}
            disabled={isDownloading}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-bold text-white shadow-lg transition-transform active:scale-95 ${
              readOnly 
                ? 'bg-slate-800 hover:bg-slate-900'
                : (clientName && signature 
                    ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200' 
                    : 'bg-slate-400 cursor-not-allowed')
            }`}
          >
            {isDownloading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Download className="w-5 h-5" />
                {readOnly ? 'Download PDF' : 'Sign & Download PDF'}
              </>
            )}
          </button>
        </div>
      </div>

    </div>
  );
};

export default OrderConfirmationForm;