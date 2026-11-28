/**
 * Nova Digital Store backend payment-API bridge (generic adapter).
 * Provider-specific request/response and webhook signature validation must be
 * adapted to the chosen payment provider before production use.
 */
require('dotenv').config();
const express = require('express');
const path = require('path');
const app = express();
app.use(express.json({limit:'100kb'}));
app.use(express.static(__dirname));

const PORT = Number(process.env.PORT || 3000);
const PAYMENT_API_URL = process.env.PAYMENT_API_URL;
const PAYMENT_API_KEY = process.env.PAYMENT_API_KEY;
const PAYMENT_API_AUTH_HEADER = process.env.PAYMENT_API_AUTH_HEADER || 'Authorization';
const PAYMENT_API_AUTH_PREFIX = process.env.PAYMENT_API_AUTH_PREFIX || 'Bearer ';

app.get('/api/health', (_req,res)=>res.json({ok:true,service:'nova-digital-store',paymentConfigured:Boolean(PAYMENT_API_URL&&PAYMENT_API_KEY)}));
app.post('/api/create-payment', async (req,res)=>{
  if(!PAYMENT_API_URL || !PAYMENT_API_KEY) return res.status(503).json({message:'Payment API belum dikonfigurasi. Set PAYMENT_API_URL dan PAYMENT_API_KEY di .env.'});
  const order=req.body?.order;
  if(!order || !order.buyer?.email || !Array.isArray(order.items) || !order.items.length) return res.status(400).json({message:'Payload order tidak lengkap.'});
  // Recalculate totals from the browser payload is NOT safe for real sales.
  // Replace this demo calculation with product prices fetched from your database.
  const total=Number(order.total);
  if(!Number.isFinite(total) || total<=0) return res.status(400).json({message:'Total transaksi tidak valid.'});
  const payload={external_id:order.id,amount:total,customer:{name:order.buyer.name,email:order.buyer.email,phone:order.buyer.phone},items:order.items,return_url:process.env.PAYMENT_RETURN_URL||`${req.protocol}://${req.get('host')}/`,callback_url:process.env.PAYMENT_CALLBACK_URL||`${req.protocol}://${req.get('host')}/api/payment-webhook`};
  try{
    const response=await fetch(PAYMENT_API_URL,{method:'POST',headers:{'Content-Type':'application/json',[PAYMENT_API_AUTH_HEADER]:`${PAYMENT_API_AUTH_PREFIX}${PAYMENT_API_KEY}`},body:JSON.stringify(payload)});
    const body=await response.json().catch(()=>({}));
    if(!response.ok) return res.status(502).json({message:'Provider payment API menolak request. Periksa konfigurasi adapter.',provider_status:response.status});
    // Common fields only; map the chosen provider response here as necessary.
    const paymentUrl=body.payment_url||body.checkout_url||body.invoice_url||body.data?.payment_url||body.data?.checkout_url||body.data?.invoice_url||'';
    const qrUrl=body.qr_url||body.data?.qr_url||'';
    const paymentId=body.payment_id||body.id||body.data?.payment_id||body.data?.id||null;
    if(!paymentUrl && !qrUrl) return res.status(502).json({message:'Invoice API merespons, tetapi URL/QR pembayaran tidak dikenali. Sesuaikan response mapping server.js dengan provider.'});
    return res.json({payment_id:paymentId,payment_url:paymentUrl,qr_url:qrUrl,status:'pending',raw_provider_status:body.status||body.data?.status||null});
  }catch(err){console.error('Payment API request failed:',err.message);return res.status(502).json({message:'Tidak dapat terhubung ke payment provider.'});}
});
app.post('/api/payment-webhook',(_req,res)=>{
  // IMPORTANT: Do not mark orders as paid here until the selected provider's
  // webhook signature is verified and the order is persisted in a trusted database.
  return res.status(501).json({message:'Webhook route placeholder. Implement provider signature verification and database status update before production.'});
});
app.listen(PORT,()=>console.log(`Nova Digital Store listening at http://localhost:${PORT}`));
