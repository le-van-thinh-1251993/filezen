// Test API usage endpoint
// Run this in browser console after logging in

async function testUsageAPI() {
    console.log('=== Testing Usage API ===\n');
    
    const toolId = 'compress-pdf';
    
    // Test GET - Check current usage
    console.log('1. Testing GET /api/usage...');
    const getRes = await fetch(`/api/usage?toolId=${toolId}`);
    const getData = await getRes.json();
    console.log('GET Response:', getData);
    console.log('');
    
    // Test POST - Increment usage
    console.log('2. Testing POST /api/usage...');
    const postRes = await fetch('/api/usage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ toolId }),
    });
    const postData = await postRes.json();
    console.log('POST Response:', postData);
    console.log('');
    
    // Check again after increment
    console.log('3. Checking usage after increment...');
    const getRes2 = await fetch(`/api/usage?toolId=${toolId}`);
    const getData2 = await getRes2.json();
    console.log('GET Response (after increment):', getData2);
    console.log('');
    
    console.log('=== Test Complete ===');
}

testUsageAPI();
