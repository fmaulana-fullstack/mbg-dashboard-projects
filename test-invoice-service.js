import { api } from './src/services/apiClient.js';

async function testInvoiceService() {
  console.log('🔍 Testing Invoice Service...\n');
  
  try {
    // Test Get Invoices
    console.log('📋 Testing getInvoices...');
    const invoices = await api.get('/invoices');
    console.log(`✅ Invoices found: ${Array.isArray(invoices) ? invoices.length : 0}`);
    if (Array.isArray(invoices) && invoices.length > 0) {
      console.log(`   Sample: ${invoices[0].invoiceNumber || invoices[0]._id}`);
    }
    
    // Test Get Invoice by ID (if we have invoices)
    if (Array.isArray(invoices) && invoices.length > 0) {
      const testInvoice = invoices[0];
      console.log(`\n📄 Testing getInvoiceById with: ${testInvoice._id}`);
      const singleInvoice = await api.get(`/invoices/${testInvoice._id}`);
      console.log(`✅ Single invoice found: ${singleInvoice.invoiceNumber || singleInvoice._id}`);
    }
    
    // Test Test Endpoints
    console.log('\n🧪 Testing test endpoints...');
    try {
      const testResult = await api.get('/invoices/test-auth');
      console.log('✅ Test auth endpoint working');
    } catch (error) {
      console.log('⚠️ Test auth endpoint failed (expected for some users):', error.message);
    }
    
    try {
      const debugResult = await api.get('/invoices/debug');
      console.log('✅ Debug endpoint working');
    } catch (error) {
      console.log('⚠️ Debug endpoint failed (expected for some users):', error.message);
    }
    
    console.log('\n🎉 Invoice service test completed!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('Error details:', error);
  }
}

// Run the test
testInvoiceService(); 