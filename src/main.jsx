import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { PDFDownloadLink, PDFViewer, Document, Page, Text, View, Image, StyleSheet } from '@react-pdf/renderer';
import { Plus, Trash2, Download, FileText, Eye, RotateCcw, Plane, ShieldCheck } from 'lucide-react';
import './styles.css';

const COMPANY = {
  name: 'SAI SWADESHI TOURS',
  address: 'No-184, 1st Floor, beside Sri Shirdi Sai Baba Mandir, RMS Colony, Seegehalli Main Road, Bhattarahalli, Virgonagar, Bengaluru, Karnataka 560049',
  gstin: '29DLXPG3549F1ZI', phone: '+91 7406487594',
};
const TERMS = [
  'All bookings are subject to availability and confirmation.',
  'Booking is confirmed only after receipt of payment/deposit.',
  'Full payment must be completed 15 days before travel/document issuance unless otherwise agreed.',
  'Prices are subject to change due to airfare, taxes, exchange rates, or supplier revisions.',
  "Passport, visa, permits, and travel documents are the customer's responsibility.",
  'Customers must check all travel documents upon receipt and report discrepancies immediately.',
  'Travel insurance is strongly recommended.',
  'Cancellation requests must be made in writing/email.',
  'Cancellation charges apply as per airline/hotel/supplier policies.',
  'Certain bookings, promotional fares, visas, and service fees may be non-refundable.',
  'Amendments/rescheduling are subject to availability and additional charges.',
  'No refund for no-show, unused services, or early departure.',
  'Refund processing time depends on airlines, hotels, and service providers.',
  'The agency acts only as an intermediary between the traveler and service providers.',
  'The agency is not liable for delays, cancellations, strikes, weather conditions, or force majeure events.',
  'Airline schedules and hotel check-in/check-out timings are subject to provider policies.',
  'Customers are responsible for compliance with local laws and regulations during travel.',
  'The agency reserves the right to modify itineraries when necessary.',
  'Any extra personal expenses are to be borne by the customer.',
  'By making payment, the customer accepts all terms and conditions.',
];
const today = new Date().toISOString().slice(0, 10);
const emptyPayment = () => ({ ref: '', date: today, mode: 'UPI', amount: '' });
const initial = () => ({
  receiptNo: '', receiptDate: today, travelDate: '', bookedOn: today,
  customer: '', phone: '', dueDate: '', manager: '', packageName: '', bookingRef: '',
  passengerType: 'Adult – Triple Sharing', rate: '', pax: '1', payments: [emptyPayment()],
});
const money = n => new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(Number(n) || 0);
function numberToWords(num) {
  num = Math.floor(Number(num) || 0);
  if (num === 0) return 'Zero';
  const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const two = n => n < 20 ? a[n] : b[Math.floor(n / 10)] + (n % 10 ? ' ' + a[n % 10] : '');
  const parts = [];
  const units = [[10000000, 'Crore'], [100000, 'Lakh'], [1000, 'Thousand'], [100, 'Hundred']];
  for (const [v, label] of units) { if (num >= v) { const q = Math.floor(num / v); parts.push((v === 100 ? a[q] : two(q)) + ' ' + label); num %= v; } }
  if (num) parts.push(two(num));
  return parts.join(' ') + ' Only';
}
const dateLabel = v => v ? new Date(`${v}T00:00:00`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

const ps = StyleSheet.create({
  page: { paddingTop: 18, paddingBottom: 22, paddingHorizontal: 34, fontFamily: 'Helvetica', color: '#0b1b32', fontSize: 9 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 5 }, logo: { width: 43, height: 43, objectFit: 'contain', marginRight: 14 }, company: { fontSize: 18, fontFamily: 'Helvetica-Bold', letterSpacing: .3, marginBottom: 4 }, address: { fontSize: 8.2, lineHeight: 1.35, color: '#26364a' }, goldLine: { height: 2.4, backgroundColor: '#bd8b25', marginBottom: 8 }, titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }, title: { fontSize: 23, fontFamily: 'Helvetica-Bold', letterSpacing: .4 }, subtitle: { fontSize: 10, marginTop: 4, color: '#334155', letterSpacing: .3 }, bookingBox: { width: 160, padding: 7, backgroundColor: '#e7eef6', borderWidth: .7, borderColor: '#9aacc0' }, smallLabel: { fontSize: 6.7, fontFamily: 'Helvetica-Bold', letterSpacing: .8, color: '#334155', marginBottom: 3 }, bookingNo: { fontSize: 12, fontFamily: 'Helvetica-Bold' }, section: { borderWidth: .7, borderColor: '#9aacc0', marginBottom: 6 }, sectionTitle: { backgroundColor: '#e7eef6', paddingVertical: 4, paddingHorizontal: 9, fontSize: 8.5, fontFamily: 'Helvetica-Bold', letterSpacing: .4 }, detailsGrid: { flexDirection: 'row', flexWrap: 'wrap' }, detailCell: { width: '33.3333%', minHeight: 29, paddingVertical: 3, paddingHorizontal: 8, backgroundColor: '#f7f9fb', borderTopWidth: .6, borderRightWidth: .6, borderColor: '#a8b7c7' }, detailValue: { fontSize: 8.5, fontFamily: 'Helvetica-Bold' }, tableHead: { flexDirection: 'row', backgroundColor: '#0b1b32', color: '#fff', minHeight: 18, alignItems: 'center' }, th: { color: '#fff', fontSize: 7.2, fontFamily: 'Helvetica-Bold', paddingHorizontal: 7, paddingVertical: 5 }, tr: { flexDirection: 'row', minHeight: 18, alignItems: 'center', borderTopWidth: .6, borderColor: '#a8b7c7' }, td: { fontSize: 7.8, paddingHorizontal: 6, paddingVertical: 3, color: '#111827' }, summary: { flexDirection: 'row' }, summaryCell: { width: '33.3333%', backgroundColor: '#e7eef6', padding: 5, borderTopWidth: .6, borderRightWidth: .6, borderColor: '#a8b7c7' }, summaryBalance: { backgroundColor: '#ffedcf' }, summaryAmount: { fontSize: 13, fontFamily: 'Helvetica-Bold', marginTop: 2 }, summaryHint: { fontSize: 7, marginTop: 1, color: '#334155' }, words: { fontSize: 7.5, marginTop: 4, marginBottom: 1 }, total: { fontSize: 9, fontFamily: 'Helvetica-Bold', padding: 4 }, ack: { flexDirection: 'row' }, ackCell: { width: '50%', backgroundColor: '#f7f9fb', padding: 7, borderTopWidth: .6, borderRightWidth: .6, borderColor: '#a8b7c7', minHeight: 48 }, ackTitle: { fontSize: 7.5, fontFamily: 'Helvetica-Bold', letterSpacing: .7, backgroundColor: '#e7eef6', padding: 5, margin: -7, marginBottom: 7 }, footNote: { fontSize: 6.5, lineHeight: 1.2, color: '#334155', marginTop: 5 }, footer: { position: 'absolute', bottom: 10, left: 34, right: 34, borderTopWidth: .6, borderColor: '#9aacc0', paddingTop: 7, flexDirection: 'row', justifyContent: 'space-between', fontSize: 7.5, fontFamily: 'Helvetica-Bold', letterSpacing: .6, color: '#334155' },
  termsTitle: { fontSize: 27, fontFamily: 'Helvetica-Bold', marginBottom: 5 }, termsIntro: { fontSize: 8.5, fontFamily: 'Helvetica-Bold', marginBottom: 12 }, termRow: { flexDirection: 'row', paddingVertical: 7, borderBottomWidth: .7, borderColor: '#9aa9b8', alignItems: 'flex-start' }, termNo: { width: 34, color: '#8a641f', fontSize: 10, fontFamily: 'Helvetica-Bold' }, termText: { flex: 1, fontSize: 9.1, lineHeight: 1.25, fontFamily: 'Helvetica-Bold', color: '#101827' }, thankBox: { marginTop: 12, padding: 12, backgroundColor: '#e7eef6', borderWidth: .7, borderColor: '#9aacc0' }, thankTitle: { fontSize: 11, fontFamily: 'Helvetica-Bold', letterSpacing: .5, marginBottom: 5 }, thankText: { fontSize: 8.5, fontFamily: 'Helvetica-Bold' }
});
function Detail({ label, value }) { return <View style={ps.detailCell}><Text style={ps.smallLabel}>{label}</Text><Text style={ps.detailValue}>{value || '—'}</Text></View>; }
function ReceiptPDF({ data, total, received, balance, words }) {
  const rowFont = data.payments.length > 4 ? 7.2 : 8.2;
  return <Document title={`Payment Receipt - ${data.receiptNo || data.bookingRef || 'Sai Swadeshi Tours'}`} author="Sai Swadeshi Tours">
    <Page size="A4" style={ps.page}>
      <View style={ps.header}><Image src="/sai-swadeshi-logo.png" style={ps.logo}/><View style={{ flex: 1 }}><Text style={ps.company}>{COMPANY.name}</Text><Text style={ps.address}>{COMPANY.address}</Text><Text style={ps.address}>GSTIN: {COMPANY.gstin} | Phone: {COMPANY.phone}</Text></View></View>
      <View style={ps.goldLine}/>
      <View style={ps.titleRow}><View><Text style={ps.title}>PAYMENT RECEIPT</Text><Text style={ps.subtitle}>BOOKING PAYMENT CONFIRMATION</Text></View><View style={ps.bookingBox}><Text style={ps.smallLabel}>RECEIPT / BOOKING NO.</Text><Text style={ps.bookingNo}>{data.receiptNo || data.bookingRef || '—'}</Text></View></View>
      <View style={ps.section}><Text style={ps.sectionTitle}>BOOKING & CUSTOMER DETAILS</Text><View style={ps.detailsGrid}>
        <Detail label="RECEIPT DATE" value={dateLabel(data.receiptDate)}/><Detail label="TRAVEL DATE" value={data.travelDate || '—'}/><Detail label="BOOKED ON" value={dateLabel(data.bookedOn)}/>
        <Detail label="CUSTOMER / BILLING NAME" value={data.customer}/><Detail label="CONTACT NUMBER" value={data.phone}/><Detail label="PAYMENT DUE DATE" value={dateLabel(data.dueDate)}/>
        <Detail label="RELATIONSHIP MANAGER" value={data.manager}/><Detail label="PACKAGE" value={data.packageName}/><Detail label="BOOKING REFERENCE" value={data.bookingRef}/>
      </View></View>
      <View style={ps.section}><Text style={ps.sectionTitle}>PACKAGE BREAKDOWN</Text><View style={ps.tableHead}><Text style={[ps.th,{width:'9%'}]}>NO.</Text><Text style={[ps.th,{width:'39%'}]}>PASSENGER TYPE</Text><Text style={[ps.th,{width:'19%'}]}>RATE / PERSON</Text><Text style={[ps.th,{width:'14%'}]}>NO. OF PAX</Text><Text style={[ps.th,{width:'19%'}]}>LINE TOTAL</Text></View><View style={ps.tr}><Text style={[ps.td,{width:'9%'}]}>01</Text><Text style={[ps.td,{width:'39%'}]}>{data.passengerType}</Text><Text style={[ps.td,{width:'19%'}]}>Rs. {money(data.rate)}</Text><Text style={[ps.td,{width:'14%'}]}>{data.pax || '0'}</Text><Text style={[ps.td,{width:'19%',fontFamily:'Helvetica-Bold'}]}>Rs. {money(total)}</Text></View></View>
      <View style={ps.section}><Text style={ps.sectionTitle}>PAYMENT SUMMARY</Text><View style={ps.summary}>
        <View style={ps.summaryCell}><Text style={ps.smallLabel}>TOTAL PACKAGE COST</Text><Text style={ps.summaryAmount}>Rs. {money(total)}</Text><Text style={ps.summaryHint}>Full booking value</Text></View>
        <View style={ps.summaryCell}><Text style={ps.smallLabel}>ADVANCE RECEIVED</Text><Text style={ps.summaryAmount}>Rs. {money(received)}</Text><Text style={ps.summaryHint}>Amount received to date</Text></View>
        <View style={[ps.summaryCell,ps.summaryBalance]}><Text style={ps.smallLabel}>BALANCE OUTSTANDING</Text><Text style={[ps.summaryAmount,{color:'#74400b'}]}>Rs. {money(balance)}</Text><Text style={ps.summaryHint}>Amount remaining to be paid</Text></View>
      </View><Text style={ps.words}>Amount received in words: {words}</Text></View>
      <View style={ps.section}><Text style={ps.sectionTitle}>PAYMENT HISTORY</Text><View style={ps.tableHead}><Text style={[ps.th,{width:'8%'}]}>NO.</Text><Text style={[ps.th,{width:'22%'}]}>RECEIPT / TXN REF.</Text><Text style={[ps.th,{width:'28%'}]}>PAYMENT DATE</Text><Text style={[ps.th,{width:'20%'}]}>PAYMENT MODE</Text><Text style={[ps.th,{width:'22%'}]}>AMOUNT</Text></View>
        {data.payments.map((p,i)=><View key={i} style={ps.tr}><Text style={[ps.td,{width:'8%',fontSize:rowFont}]}>{String(i+1).padStart(2,'0')}</Text><Text style={[ps.td,{width:'22%',fontSize:rowFont}]}>{p.ref || '—'}</Text><Text style={[ps.td,{width:'28%',fontSize:rowFont}]}>{dateLabel(p.date)}</Text><Text style={[ps.td,{width:'20%',fontSize:rowFont}]}>{p.mode}</Text><Text style={[ps.td,{width:'22%',fontSize:rowFont,fontFamily:'Helvetica-Bold'}]}>Rs. {money(p.amount)}</Text></View>)}
        <Text style={ps.total}>TOTAL RECEIVED: Rs. {money(received)}</Text>
      </View>
      <View style={ps.section}><View style={ps.ack}><View style={ps.ackCell}><Text style={ps.ackTitle}>PAYMENT ACKNOWLEDGEMENT</Text><Text style={{fontSize:9.5,lineHeight:1.5}}>Thank you for choosing us for your journey. Please retain this receipt for your records.</Text></View><View style={ps.ackCell}><Text style={ps.ackTitle}>AUTHORISED SIGNATORY</Text><View style={{borderTopWidth:1,borderColor:'#111827',width:180,marginTop:20,marginBottom:6}}/><Text style={{fontSize:9.5}}>For SAI SWADESHI TOURS</Text></View></View></View>
      <Text style={ps.footNote}>This document records the payment(s) listed above against the referenced booking. Tax invoice / GST particulars, where applicable, should be issued and verified separately in accordance with the business's tax treatment.</Text>
      <View style={ps.footer}><Text>TRAVEL PAYMENT RECEIPT</Text><Text>PAGE 1</Text></View>
    </Page>
    <Page size="A4" style={ps.page}>
      <Text style={ps.termsTitle}>TERMS & CONDITIONS</Text><Text style={ps.termsIntro}>Please read these booking conditions carefully and retain them with your payment receipt.</Text>
      {TERMS.map((term,i)=><View key={i} style={ps.termRow} wrap={false}><Text style={ps.termNo}>{String(i+1).padStart(2,'0')}</Text><Text style={ps.termText}>{term}</Text></View>)}
      <View style={ps.thankBox}><Text style={ps.thankTitle}>THANK YOU FOR TRAVELLING WITH US</Text><Text style={ps.thankText}>We wish you a safe, comfortable and memorable journey.</Text></View>
      <View style={ps.footer}><Text>TRAVEL PAYMENT RECEIPT</Text><Text>PAGE 2</Text></View>
    </Page>
  </Document>;
}

function Field({ label, value, onChange, type='text', placeholder='', required=false }) { return <label className="field"><span>{label}{required && <b> *</b>}</span><input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} required={required}/></label>; }
function App() {
  const [data,setData] = useState(initial);
  const [showPreview,setShowPreview] = useState(false);
  const update = (key,value) => setData(d=>({...d,[key]:value}));
  const total = useMemo(()=>Math.max(0,Number(data.rate)||0) * Math.max(0,Number(data.pax)||0),[data.rate,data.pax]);
  const received = useMemo(()=>data.payments.reduce((s,p)=>s+(Number(p.amount)||0),0),[data.payments]);
  const balance = total-received;
  const words = numberToWords(received);
  const pdfReady = data.customer.trim() && data.receiptNo.trim() && data.packageName.trim() && Number(data.rate)>0 && Number(data.pax)>0 && data.payments.length>0 && received<=total;
  const updatePayment = (i,key,value) => update('payments',data.payments.map((p,j)=>j===i?{...p,[key]:value}:p));
  const reset = () => { if(confirm('Clear all entered details?')) { setData(initial()); setShowPreview(false); } };
  return <div className="app-shell">
    <header className="topbar"><div className="brand"><img src="/sai-swadeshi-logo.png"/><div><strong>SAI SWADESHI TOURS</strong><small>PAYMENT RECEIPT GENERATOR</small></div></div><div className="secure"><ShieldCheck size={16}/> No account required</div></header>
    <main className="main"><section className="intro"><div className="eyebrow"><Plane size={15}/> TRAVEL DOCUMENTS, MADE SIMPLE</div><h1>Create your payment receipt.</h1><p>Enter booking details, review the automatically calculated payment summary, and download a professionally formatted two-page PDF.</p><div className="steps"><span className="active">1 <small>Enter details</small></span><i></i><span>2 <small>Preview</small></span><i></i><span>3 <small>Download</small></span></div></section>
      <div className="workspace"><section className="form-panel">
        <div className="panel-heading"><div><h2>Booking details</h2><p>Fields marked with * are required.</p></div><button className="text-button" onClick={reset}><RotateCcw size={15}/> Reset</button></div>
        <div className="form-section"><h3><span>01</span> Receipt information</h3><div className="fields three"><Field label="Receipt / booking number" value={data.receiptNo} onChange={v=>update('receiptNo',v)} placeholder="e.g. SSTT/4587" required/><Field label="Receipt date" type="date" value={data.receiptDate} onChange={v=>update('receiptDate',v)}/><Field label="Booked on" type="date" value={data.bookedOn} onChange={v=>update('bookedOn',v)}/></div></div>
        <div className="form-section"><h3><span>02</span> Customer & travel details</h3><div className="fields two"><Field label="Customer / billing name" value={data.customer} onChange={v=>update('customer',v)} placeholder="Customer full name" required/><Field label="Contact number" value={data.phone} onChange={v=>update('phone',v)} placeholder="10-digit mobile number"/><Field label="Travel date" value={data.travelDate} onChange={v=>update('travelDate',v)} placeholder="e.g. 14–15 Dec 2026"/><Field label="Payment due date" type="date" value={data.dueDate} onChange={v=>update('dueDate',v)}/><Field label="Relationship manager" value={data.manager} onChange={v=>update('manager',v)} placeholder="Staff name"/><Field label="Package name" value={data.packageName} onChange={v=>update('packageName',v)} placeholder="e.g. SHIRDI 1N/2D" required/><Field label="Booking reference" value={data.bookingRef} onChange={v=>update('bookingRef',v)} placeholder="Booking reference"/></div></div>
        <div className="form-section"><h3><span>03</span> Package breakdown</h3><div className="fields two"><label className="field"><span>Passenger type</span><select value={data.passengerType} onChange={e=>update('passengerType',e.target.value)}><option>Adult – Single Sharing</option><option>Adult – Twin Sharing</option><option>Adult – Triple Sharing</option><option>Child with bed</option><option>Child without bed</option><option>Infant</option><option>Custom</option></select></label><Field label="Rate per person (₹)" type="number" value={data.rate} onChange={v=>update('rate',v)} placeholder="0.00" required/><Field label="Number of passengers" type="number" value={data.pax} onChange={v=>update('pax',v)} required/></div><div className="total-strip"><span>Total package cost</span><strong>₹ {money(total)}</strong></div></div>
        <div className="form-section"><div className="section-head"><h3><span>04</span> Payment history</h3><button className="add-button" onClick={()=>{if(data.payments.length<6)update('payments',[...data.payments,emptyPayment()]);else alert('A maximum of 6 payment entries is supported to preserve the two-page receipt layout.')}}><Plus size={15}/> Add payment</button></div>
          {data.payments.map((p,i)=><div className="payment-row" key={i}><div className="payment-index">{String(i+1).padStart(2,'0')}</div><Field label="Transaction reference" value={p.ref} onChange={v=>updatePayment(i,'ref',v)} placeholder="Transaction ID"/><Field label="Payment date" type="date" value={p.date} onChange={v=>updatePayment(i,'date',v)}/><label className="field"><span>Payment mode</span><select value={p.mode} onChange={e=>updatePayment(i,'mode',e.target.value)}>{['UPI','Cash','Online','Bank Transfer','Card','Cheque','Other'].map(x=><option key={x}>{x}</option>)}</select></label><Field label="Amount (₹)" type="number" value={p.amount} onChange={v=>updatePayment(i,'amount',v)} placeholder="0.00"/><button className="icon-button" disabled={data.payments.length===1} onClick={()=>update('payments',data.payments.filter((_,j)=>j!==i))} aria-label="Remove payment"><Trash2 size={16}/></button></div>)}
          <div className="summary-cards"><div><small>Total package cost</small><strong>₹ {money(total)}</strong></div><div><small>Advance received</small><strong>₹ {money(received)}</strong></div><div className={balance<0?'negative':''}><small>Balance outstanding</small><strong>₹ {money(balance)}</strong></div></div><p className="words-line">Amount received in words: <b>{words}</b></p>
          {balance<0 && <p className="error">Total received cannot exceed the total package cost. Please check the payment entries.</p>}
        </div>
        <div className="form-actions"><button className="secondary" onClick={()=>setShowPreview(!showPreview)}><Eye size={17}/>{showPreview?'Hide preview':'Preview receipt'}</button><PDFDownloadLink document={<ReceiptPDF data={data} total={total} received={received} balance={balance} words={words}/>} fileName={`${(data.receiptNo||'Sai-Swadeshi-Receipt').replace(/[^a-z0-9-_]/gi,'_')}.pdf`} className={`primary ${!pdfReady?'disabled':''}`}><Download size={17}/> Download PDF</PDFDownloadLink></div>
        {!pdfReady && <p className="helper">Enter the required details, add a valid package rate and ensure payments do not exceed the package cost to enable a valid receipt.</p>}
      </section>
      {showPreview && <section className="preview-panel"><div className="preview-heading"><div><h2>PDF preview</h2><p>Two-page receipt · A4</p></div><FileText size={20}/></div><PDFViewer width="100%" height="900" showToolbar={true}><ReceiptPDF data={data} total={total} received={received} balance={balance} words={words}/></PDFViewer></section>}
      </div>
      <div className="privacy-note"><ShieldCheck size={17}/><div><b>Your booking details are not stored.</b><span>Receipt generation happens in your browser. Refreshing or closing the page clears the entered information.</span></div></div>
    </main><footer>© {new Date().getFullYear()} Sai Swadeshi Tours · Payment Receipt Generator</footer>
  </div>;
}

createRoot(document.getElementById('root')).render(<App/>);
