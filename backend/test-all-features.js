/**
 * CollabSpace - Complete Feature Testing Script
 * Tests all API endpoints and features
 */

const axios = require('axios');

const API_URL = 'http://localhost:4000';
let authToken = null;
let refreshToken = null;
let userId = null;
let workspaceId = null;
let roomId = null;
let documentId = null;
let canvasId = null;
let commentId = null;

// Test data
const testUser = {
  email: `test${Date.now()}@example.com`,
  username: `testuser${Date.now()}`,
  displayName: `Test User ${Date.now()}`,
  password: 'Test123!@#$'
};

// Color codes for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

function log(message, color = colors.reset) {
  console.log(`${color}${message}${colors.reset}`);
}

function success(message) {
  log(`✓ ${message}`, colors.green);
}

function error(message) {
  log(`✗ ${message}`, colors.red);
}

function info(message) {
  log(`ℹ ${message}`, colors.cyan);
}

function section(message) {
  log(`\n${'='.repeat(60)}`, colors.blue);
  log(message, colors.blue);
  log('='.repeat(60), colors.blue);
}

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Test 1: Backend Health Check
async function testBackendHealth() {
  section('Test 1: Backend Health Check');
  try {
    const response = await axios.get(`${API_URL}/`);
    if (response.data.status === 'running') {
      success('Backend is running');
      info(`API Version: ${response.data.version}`);
      info(`API Name: ${response.data.name}`);
      return true;
    }
    error('Backend health check failed');
    return false;
  } catch (err) {
    error(`Backend health check failed: ${err.message}`);
    return false;
  }
}

// Test 2: User Registration
async function testRegistration() {
  section('Test 2: User Registration');
  try {
    const response = await axios.post(`${API_URL}/api/auth/register`, testUser);
    if (response.data.user && response.data.accessToken) {
      authToken = response.data.accessToken;
      refreshToken = response.data.refreshToken;
      userId = response.data.user.id;
      success('User registered successfully');
      info(`User ID: ${userId}`);
      info(`Username: ${response.data.user.username}`);
      info(`Email: ${response.data.user.email}`);
      return true;
    }
    error('Registration failed - Invalid response structure');
    return false;
  } catch (err) {
    error(`Registration failed: ${err.response?.data?.message || err.message}`);
    return false;
  }
}

// Test 3: User Login
async function testLogin() {
  section('Test 3: User Login');
  try {
    const response = await axios.post(`${API_URL}/api/auth/login`, {
      email: testUser.email,
      password: testUser.password
    });
    if (response.data.user && response.data.accessToken) {
      authToken = response.data.accessToken;
      refreshToken = response.data.refreshToken;
      success('User logged in successfully');
      info(`Access Token: ${authToken.substring(0, 20)}...`);
      return true;
    }
    error('Login failed - Invalid response structure');
    return false;
  } catch (err) {
    error(`Login failed: ${err.response?.data?.message || err.message}`);
    return false;
  }
}

// Test 4: Get Current User
async function testGetCurrentUser() {
  section('Test 4: Get Current User');
  try {
    const response = await axios.get(`${API_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    if (response.data.id === userId) {
      success('Get current user successful');
      info(`User: ${response.data.username} (${response.data.email})`);
      return true;
    }
    error('Get current user failed - User ID mismatch');
    return false;
  } catch (err) {
    error(`Get current user failed: ${err.response?.data?.message || err.message}`);
    return false;
  }
}

// Test 5: Refresh Token
async function testRefreshToken() {
  section('Test 5: Refresh Token');
  try {
    const response = await axios.post(`${API_URL}/api/auth/refresh-token`, {
      refreshToken: refreshToken
    });
    if (response.data.accessToken) {
      const oldToken = authToken;
      authToken = response.data.accessToken;
      success('Token refreshed successfully');
      info(`Old Token: ${oldToken.substring(0, 20)}...`);
      info(`New Token: ${authToken.substring(0, 20)}...`);
      return true;
    }
    error('Token refresh failed - No new access token');
    return false;
  } catch (err) {
    error(`Token refresh failed: ${err.response?.data?.message || err.message}`);
    return false;
  }
}

// Test 6: Create Workspace
async function testCreateWorkspace() {
  section('Test 6: Create Workspace');
  try {
    const response = await axios.post(
      `${API_URL}/api/workspaces`,
      {
        name: 'Test Workspace',
        description: 'Workspace for testing purposes'
      },
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    if (response.data.id) {
      workspaceId = response.data.id;
      success('Workspace created successfully');
      info(`Workspace ID: ${workspaceId}`);
      info(`Name: ${response.data.name}`);
      return true;
    }
    error('Workspace creation failed - No ID returned');
    return false;
  } catch (err) {
    error(`Workspace creation failed: ${err.response?.data?.message || err.message}`);
    return false;
  }
}

// Test 7: Get All Workspaces
async function testGetWorkspaces() {
  section('Test 7: Get All Workspaces');
  try {
    const response = await axios.get(`${API_URL}/api/workspaces`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    if (Array.isArray(response.data) && response.data.length > 0) {
      success('Retrieved workspaces successfully');
      info(`Total Workspaces: ${response.data.length}`);
      return true;
    }
    error('Get workspaces failed - No workspaces returned');
    return false;
  } catch (err) {
    error(`Get workspaces failed: ${err.response?.data?.message || err.message}`);
    return false;
  }
}

// Test 8: Get Workspace by ID
async function testGetWorkspaceById() {
  section('Test 8: Get Workspace by ID');
  try {
    const response = await axios.get(`${API_URL}/api/workspaces/${workspaceId}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    if (response.data.id === workspaceId) {
      success('Retrieved workspace by ID successfully');
      info(`Workspace: ${response.data.name}`);
      return true;
    }
    error('Get workspace by ID failed - ID mismatch');
    return false;
  } catch (err) {
    error(`Get workspace by ID failed: ${err.response?.data?.message || err.message}`);
    return false;
  }
}

// Test 9: Update Workspace
async function testUpdateWorkspace() {
  section('Test 9: Update Workspace');
  try {
    const response = await axios.patch(
      `${API_URL}/api/workspaces/${workspaceId}`,
      { name: 'Updated Test Workspace' },
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    if (response.data.name === 'Updated Test Workspace') {
      success('Workspace updated successfully');
      info(`New Name: ${response.data.name}`);
      return true;
    }
    error('Workspace update failed - Name not updated');
    return false;
  } catch (err) {
    error(`Workspace update failed: ${err.response?.data?.message || err.message}`);
    return false;
  }
}

// Test 10: Create Room
async function testCreateRoom() {
  section('Test 10: Create Room');
  try {
    const response = await axios.post(
      `${API_URL}/api/rooms`,
      {
        name: 'Test Room',
        workspaceId: workspaceId,
        description: 'Test room for collaboration'
      },
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    if (response.data.id) {
      roomId = response.data.id;
      success('Room created successfully');
      info(`Room ID: ${roomId}`);
      info(`Name: ${response.data.name}`);
      info(`Type: ${response.data.type}`);
      return true;
    }
    error('Room creation failed - No ID returned');
    return false;
  } catch (err) {
    error(`Room creation failed: ${err.response?.data?.message || err.message}`);
    return false;
  }
}

// Test 11: Get Room by ID
async function testGetRoomById() {
  section('Test 11: Get Room by ID');
  try {
    const response = await axios.get(`${API_URL}/api/rooms/${roomId}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    if (response.data.id === roomId) {
      success('Retrieved room by ID successfully');
      info(`Room: ${response.data.name}`);
      return true;
    }
    error('Get room by ID failed - ID mismatch');
    return false;
  } catch (err) {
    error(`Get room by ID failed: ${err.response?.data?.message || err.message}`);
    return false;
  }
}

// Test 12: Get Document by Room
async function testGetDocumentByRoom() {
  section('Test 12: Get Document by Room');
  try {
    const response = await axios.get(`${API_URL}/api/documents/room/${roomId}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    if (response.data) {
      documentId = response.data.id;
      success('Retrieved document by room successfully');
      info(`Document ID: ${documentId}`);
      return true;
    }
    error('Get document by room failed');
    return false;
  } catch (err) {
    error(`Get document by room failed: ${err.response?.data?.message || err.message}`);
    return false;
  }
}

// Test 13: Create Document Operation
async function testCreateDocumentOperation() {
  section('Test 13: Create Document Operation');
  try {
    const response = await axios.post(
      `${API_URL}/api/documents/room/${roomId}/operations`,
      {
        type: 'INSERT',
        position: 0,
        content: 'Hello, World!'
      },
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    if (response.data) {
      success('Document operation created successfully');
      info(`Operation Type: ${response.data.type}`);
      return true;
    }
    error('Document operation creation failed');
    return false;
  } catch (err) {
    error(`Document operation creation failed: ${err.response?.data?.message || err.message}`);
    return false;
  }
}

// Test 14: Get Canvas by Room
async function testGetCanvasByRoom() {
  section('Test 14: Get Canvas by Room');
  try {
    const response = await axios.get(`${API_URL}/api/canvas/room/${roomId}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    if (response.data) {
      canvasId = response.data.id;
      success('Retrieved canvas by room successfully');
      info(`Canvas ID: ${canvasId}`);
      return true;
    }
    error('Get canvas by room failed');
    return false;
  } catch (err) {
    error(`Get canvas by room failed: ${err.response?.data?.message || err.message}`);
    return false;
  }
}

// Test 15: Create Canvas Object
async function testCreateCanvasObject() {
  section('Test 15: Create Canvas Object');
  try {
    const response = await axios.post(
      `${API_URL}/api/canvas/room/${roomId}/objects`,
      {
        type: 'RECTANGLE',
        x: 100,
        y: 100,
        width: 200,
        height: 150,
        fill: '#ff0000'
      },
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    if (response.data && response.data.id) {
      success('Canvas object created successfully');
      info(`Object ID: ${response.data.id}`);
      info(`Type: ${response.data.type}`);
      return true;
    }
    error('Canvas object creation failed');
    return false;
  } catch (err) {
    error(`Canvas object creation failed: ${err.response?.data?.message || err.message}`);
    return false;
  }
}

// Test 16: Create Comment
async function testCreateComment() {
  section('Test 16: Create Comment');
  try {
    const response = await axios.post(
      `${API_URL}/api/comments`,
      {
        content: 'This is a test comment',
        roomId: roomId,
        documentId: documentId,
        x: 10,
        y: 20
      },
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    if (response.data && response.data.id) {
      commentId = response.data.id;
      success('Comment created successfully');
      info(`Comment ID: ${commentId}`);
      info(`Content: ${response.data.content}`);
      return true;
    }
    error('Comment creation failed');
    return false;
  } catch (err) {
    error(`Comment creation failed: ${err.response?.data?.message || err.message}`);
    return false;
  }
}

// Test 17: Get Comments
async function testGetComments() {
  section('Test 17: Get Comments');
  try {
    const response = await axios.get(
      `${API_URL}/api/comments?roomId=${roomId}`,
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    if (Array.isArray(response.data) && response.data.length > 0) {
      success('Retrieved comments successfully');
      info(`Total Comments: ${response.data.length}`);
      return true;
    }
    error('Get comments failed - No comments returned');
    return false;
  } catch (err) {
    error(`Get comments failed: ${err.response?.data?.message || err.message}`);
    return false;
  }
}

// Test 18: Update Comment
async function testUpdateComment() {
  section('Test 18: Update Comment');
  try {
    const response = await axios.patch(
      `${API_URL}/api/comments/${commentId}`,
      { content: 'Updated test comment' },
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    if (response.data.content === 'Updated test comment') {
      success('Comment updated successfully');
      info(`New Content: ${response.data.content}`);
      return true;
    }
    error('Comment update failed - Content not updated');
    return false;
  } catch (err) {
    error(`Comment update failed: ${err.response?.data?.message || err.message}`);
    return false;
  }
}

// Test 19: Database Connection via Prisma
async function testDatabaseConnection() {
  section('Test 19: Database Connection');
  try {
    // Try to get user profile which requires database access
    const response = await axios.get(`${API_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    if (response.data) {
      success('Database connection is working');
      info('✓ PostgreSQL connection active');
      info('✓ Prisma ORM functional');
      return true;
    }
    error('Database connection test failed');
    return false;
  } catch (err) {
    error(`Database connection test failed: ${err.response?.data?.message || err.message}`);
    return false;
  }
}

// Test 20: Cleanup - Delete Resources
async function testCleanup() {
  section('Test 20: Cleanup - Delete Resources');
  let success_count = 0;
  
  // Delete comment
  try {
    await axios.delete(`${API_URL}/api/comments/${commentId}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    success('✓ Comment deleted');
    success_count++;
  } catch (err) {
    error(`✗ Comment deletion failed: ${err.message}`);
  }

  // Delete room
  try {
    await axios.delete(`${API_URL}/api/rooms/${roomId}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    success('✓ Room deleted');
    success_count++;
  } catch (err) {
    error(`✗ Room deletion failed: ${err.message}`);
  }

  // Delete workspace
  try {
    await axios.delete(`${API_URL}/api/workspaces/${workspaceId}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    success('✓ Workspace deleted');
    success_count++;
  } catch (err) {
    error(`✗ Workspace deletion failed: ${err.message}`);
  }

  info(`Cleanup completed: ${success_count}/3 resources deleted`);
  return success_count === 3;
}

// Main test runner
async function runAllTests() {
  log('\n' + '▓'.repeat(60), colors.cyan);
  log('   COLLABSPACE - COMPREHENSIVE FEATURE TESTING', colors.cyan);
  log('▓'.repeat(60) + '\n', colors.cyan);

  const results = {
    passed: 0,
    failed: 0,
    total: 0
  };

  const tests = [
    { name: 'Backend Health', fn: testBackendHealth },
    { name: 'User Registration', fn: testRegistration },
    { name: 'User Login', fn: testLogin },
    { name: 'Get Current User', fn: testGetCurrentUser },
    { name: 'Refresh Token', fn: testRefreshToken },
    { name: 'Create Workspace', fn: testCreateWorkspace },
    { name: 'Get All Workspaces', fn: testGetWorkspaces },
    { name: 'Get Workspace by ID', fn: testGetWorkspaceById },
    { name: 'Update Workspace', fn: testUpdateWorkspace },
    { name: 'Create Room', fn: testCreateRoom },
    { name: 'Get Room by ID', fn: testGetRoomById },
    { name: 'Get Document by Room', fn: testGetDocumentByRoom },
    { name: 'Create Document Operation', fn: testCreateDocumentOperation },
    { name: 'Get Canvas by Room', fn: testGetCanvasByRoom },
    { name: 'Create Canvas Object', fn: testCreateCanvasObject },
    { name: 'Create Comment', fn: testCreateComment },
    { name: 'Get Comments', fn: testGetComments },
    { name: 'Update Comment', fn: testUpdateComment },
    { name: 'Database Connection', fn: testDatabaseConnection },
    { name: 'Cleanup Resources', fn: testCleanup }
  ];

  for (const test of tests) {
    results.total++;
    const passed = await test.fn();
    if (passed) {
      results.passed++;
    } else {
      results.failed++;
    }
    await sleep(500); // Small delay between tests
  }

  // Final Results
  section('FINAL RESULTS');
  log('\nTest Summary:', colors.cyan);
  log('─'.repeat(60), colors.cyan);
  success(`Passed: ${results.passed}/${results.total}`);
  if (results.failed > 0) {
    error(`Failed: ${results.failed}/${results.total}`);
  }
  
  const percentage = ((results.passed / results.total) * 100).toFixed(2);
  log(`\nSuccess Rate: ${percentage}%`, colors.cyan);
  
  if (results.passed === results.total) {
    log('\n🎉 ALL TESTS PASSED! ALL FEATURES ARE WORKING! 🎉\n', colors.green);
  } else {
    log('\n⚠ SOME TESTS FAILED. PLEASE CHECK THE ERRORS ABOVE. ⚠\n', colors.yellow);
  }
}

// Run all tests
runAllTests().catch(err => {
  error(`\nFatal error during testing: ${err.message}`);
  process.exit(1);
});
