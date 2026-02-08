
import React, { useState, useEffect } from 'react';
import { fetchBills, payBill } from '../api';
import { User } from '../types';
import { CreditCard, Download, CheckCircle, AlertCircle, Loader2, Wallet, ArrowUpRight } from 'lucide-react';

interface Props { user: User; }

const Billing: React.FC<Props> = ({ user }) => {
  const [bills, setBills] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);

  const loadData = () => {
    setLoading(true);
    fetchBills(user.id).then(data => {
      setBills(data);
      setLoading(false);
    });
  };

  useEffect(() => { loadData(); }, [user.id]);

  const handlePayment = async (billId: string) => {
    setProcessing(billId);
    // Simulate payment gateway
    await new Promise(r => setTimeout(r, 1500));
    await payBill(billId);
    setProcessing(null);
    loadData();
  };

  if (loading && bills.length === 0) return (
    <div className="h-full flex items-center justify-center p-20">
      <Loader2 className="animate-spin text-emerald-600" size={48} />
    </div>
  );

  const unpaid = bills.filter(b => b.status === 'UNPAID');
  const totalUnpaid = unpaid.reduce((acc, b) => acc + (b.totalAmount || b.amount), 0);

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div>
        <h1 className="text-4xl font-black text-slate-900 tracking-tighter">Billing & Wallet</h1>
        <p className="text-slate-500 font-medium">Manage your invoices and insurance claims.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Column: Bills Table */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-[3rem] border border-slate-100 shadow-2xl overflow-hidden">
             <div className="overflow-x-auto">
               <table className="w-full text-left">
                  <thead className="bg-slate-50/50 border-b border-slate-100">
                    <tr>
                      <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Service Item</th>
                      <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Date</th>
                      <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Total</th>
                      <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                      <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {bills.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-8 py-20 text-center text-slate-300 font-bold italic">No invoice history.</td>
                      </tr>
                    ) : (
                      bills.map((bill) => (
                        <tr key={bill.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-8 py-6">
                             <p className="font-bold text-slate-800">{bill.description}</p>
                             <p className="text-[10px] text-slate-400 font-mono uppercase tracking-tighter">#INV-{bill.id}</p>
                          </td>
                          <td className="px-8 py-6 text-sm font-bold text-slate-500">{bill.date}</td>
                          <td className="px-8 py-6 font-black text-slate-900">${(bill.totalAmount || bill.amount).toFixed(2)}</td>
                          <td className="px-8 py-6">
                            <span className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${
                              bill.status === 'PAID' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                            }`}>
                              {bill.status === 'PAID' ? <CheckCircle size={12} /> : <AlertCircle size={12} />}
                              {bill.status}
                            </span>
                          </td>
                          <td className="px-8 py-6 text-right">
                             <div className="flex items-center justify-end gap-2">
                                {bill.status === 'UNPAID' && (
                                  <button 
                                    onClick={() => handlePayment(bill.id)}
                                    disabled={processing === bill.id}
                                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all disabled:opacity-50"
                                  >
                                    {processing === bill.id ? <Loader2 className="animate-spin" size={14} /> : 'Pay Now'}
                                  </button>
                                )}
                                <button className="p-2 text-slate-400 hover:text-slate-800 transition-colors">
                                   <Download size={18} />
                                </button>
                             </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
               </table>
             </div>
          </div>
        </div>

        {/* Right Column: Summaries */}
        <div className="lg:col-span-4 space-y-8">
           <div className="bg-slate-950 p-10 rounded-[3rem] text-white shadow-3xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-10 opacity-10 group-hover:scale-110 transition-transform duration-1000">
                 <Wallet size={120} />
              </div>
              <p className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] mb-4">Current Outstanding</p>
              <h2 className="text-6xl font-black tracking-tighter text-emerald-400 mb-8">${totalUnpaid.toFixed(2)}</h2>
              
              <div className="flex flex-col gap-4">
                 <button 
                  disabled={totalUnpaid === 0}
                  className="w-full bg-white hover:bg-slate-100 text-slate-950 font-black py-5 rounded-[2rem] transition-all flex items-center justify-center gap-2 text-lg shadow-2xl shadow-emerald-500/20 disabled:opacity-30"
                 >
                    Clear All Dues
                    <ArrowUpRight size={20} />
                 </button>
                 <p className="text-[10px] text-center text-slate-500 font-bold uppercase tracking-widest">Secure 256-bit Encrypted Payments</p>
              </div>
           </div>

           <div className="bg-white p-8 rounded-[3.5rem] border border-slate-100 shadow-2xl space-y-8">
              <h4 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-3">
                 <CreditCard className="text-emerald-500" />
                 Linked Wallets
              </h4>
              <div className="space-y-4">
                 <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                       <div className="w-12 h-8 bg-slate-900 rounded-lg"></div>
                       <div>
                          <p className="text-sm font-black text-slate-800">Visa Debit</p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Ending 4242</p>
                       </div>
                    </div>
                    <span className="bg-emerald-100 text-emerald-700 text-[8px] font-black uppercase px-2 py-1 rounded-lg">Primary</span>
                 </div>
                 <button className="w-full py-5 border-2 border-dashed border-slate-100 rounded-[2rem] text-slate-400 text-xs font-black uppercase tracking-widest hover:border-emerald-200 hover:text-emerald-600 transition-all">
                    + Link New Method
                 </button>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Billing;
