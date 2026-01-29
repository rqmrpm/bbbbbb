/**
 * Chat App API - Cloudflare Worker
 * Backend for the random video chat application
 */

const ADMIN_USERNAME = 'mgdmgd12119241';
const ADMIN_PASSWORD = 'Alpha77$!Control#P@nel2026';

// ===== CORS HEADERS =====
const CORS_HEADERS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
    'Access-Control-Max-Age': '86400',
};

// ===== MAIN HANDLER =====
export default {
    async fetch(request, env) {
        // Handle CORS preflight
        if (request.method === 'OPTIONS') {
            return new Response(null, { headers: CORS_HEADERS });
        }

        const url = new URL(request.url);
        const path = url.pathname;
        const method = request.method;

        try {
            // ===== USER ROUTES =====
            if (path === '/api/user/register' && method === 'POST') {
                return await registerUser(request, env);
            }

            if (path === '/api/user/login' && method === 'POST') {
                return await loginUser(request, env);
            }

            if (path === '/api/user/profile' && method === 'GET') {
                return await getUserProfile(request, env);
            }

            if (path === '/api/user/update-balance' && method === 'POST') {
                return await updateBalance(request, env);
            }

            // ===== SUPPORT ROUTES =====
            if (path === '/api/support/send-message' && method === 'POST') {
                return await sendSupportMessage(request, env);
            }

            if (path === '/api/support/get-messages' && method === 'GET') {
                return await getSupportMessages(request, env);
            }

            if (path === '/api/support/reply' && method === 'POST') {
                return await replySupportMessage(request, env);
            }

            // ===== ADMIN ROUTES =====
            if (path === '/api/admin/login' && method === 'POST') {
                return await adminLogin(request, env);
            }

            if (path === '/api/admin/get-requests' && method === 'GET') {
                return await getAdminRequests(request, env);
            }

            if (path === '/api/admin/charge-user' && method === 'POST') {
                return await chargeUserFromAdmin(request, env);
            }

            if (path === '/api/admin/get-conversations' && method === 'GET') {
                return await getAdminConversations(request, env);
            }

            // ===== HEALTH CHECK =====
            if (path === '/api/health' && method === 'GET') {
                return jsonResponse({ status: 'ok', timestamp: new Date().toISOString() });
            }

            return jsonResponse({ error: 'Route not found' }, 404);
        } catch (error) {
            console.error('Error:', error);
            return jsonResponse({ error: error.message }, 500);
        }
    }
};

// ===== USER FUNCTIONS =====
async function registerUser(request, env) {
    const { username, gender, walletAddress, networkType } = await request.json();

    if (!username || !gender || !walletAddress || !networkType) {
        return jsonResponse({ error: 'Missing required fields' }, 400);
    }

    const userId = generateId();
    const userData = {
        id: userId,
        username,
        gender,
        balance: 100,
        walletAddress,
        networkType,
        createdAt: new Date().toISOString(),
        contacts: [],
        transactions: []
    };

    await env.USERS.put(`user:${userId}`, JSON.stringify(userData));
    await env.USERS.put(`username:${username}`, userId);

    return jsonResponse({
        success: true,
        user: userData
    }, 201);
}

async function loginUser(request, env) {
    const { username } = await request.json();

    if (!username) {
        return jsonResponse({ error: 'Username required' }, 400);
    }

    const userId = await env.USERS.get(`username:${username}`);
    if (!userId) {
        return jsonResponse({ error: 'User not found' }, 404);
    }

    const userData = await env.USERS.get(`user:${userId}`);
    return jsonResponse({
        success: true,
        user: JSON.parse(userData)
    });
}

async function getUserProfile(request, env) {
    const url = new URL(request.url);
    const userId = url.searchParams.get('id');

    if (!userId) {
        return jsonResponse({ error: 'User ID required' }, 400);
    }

    const userData = await env.USERS.get(`user:${userId}`);
    if (!userData) {
        return jsonResponse({ error: 'User not found' }, 404);
    }

    return jsonResponse({
        success: true,
        user: JSON.parse(userData)
    });
}

async function updateBalance(request, env) {
    const { userId, amount, type } = await request.json();

    if (!userId || amount === undefined || !type) {
        return jsonResponse({ error: 'Missing required fields' }, 400);
    }

    const userData = await env.USERS.get(`user:${userId}`);
    if (!userData) {
        return jsonResponse({ error: 'User not found' }, 404);
    }

    const user = JSON.parse(userData);
    user.balance += amount;

    // Add transaction
    const transaction = {
        id: generateId(),
        type,
        amount,
        timestamp: new Date().toISOString()
    };
    user.transactions.push(transaction);

    await env.USERS.put(`user:${userId}`, JSON.stringify(user));

    return jsonResponse({
        success: true,
        user,
        transaction
    });
}

// ===== SUPPORT FUNCTIONS =====
async function sendSupportMessage(request, env) {
    const { userId, username, message, walletAddress, networkType } = await request.json();

    if (!userId || !message) {
        return jsonResponse({ error: 'Missing required fields' }, 400);
    }

    const messageId = generateId();
    const supportMessage = {
        id: messageId,
        userId,
        username,
        message,
        walletAddress,
        networkType,
        status: 'pending',
        createdAt: new Date().toISOString(),
        replies: []
    };

    await env.MESSAGES.put(`message:${messageId}`, JSON.stringify(supportMessage));

    // Add to admin requests
    const adminRequests = await env.ADMIN_REQUESTS.get('all_requests') || '[]';
    const requests = JSON.parse(adminRequests);
    requests.push(messageId);
    await env.ADMIN_REQUESTS.put('all_requests', JSON.stringify(requests));

    return jsonResponse({
        success: true,
        messageId,
        message: supportMessage
    }, 201);
}

async function getSupportMessages(request, env) {
    const url = new URL(request.url);
    const userId = url.searchParams.get('userId');

    if (!userId) {
        return jsonResponse({ error: 'User ID required' }, 400);
    }

    const allRequests = await env.ADMIN_REQUESTS.get('all_requests') || '[]';
    const requests = JSON.parse(allRequests);

    const userMessages = [];
    for (const messageId of requests) {
        const message = await env.MESSAGES.get(`message:${messageId}`);
        if (message) {
            const parsedMessage = JSON.parse(message);
            if (parsedMessage.userId === userId) {
                userMessages.push(parsedMessage);
            }
        }
    }

    return jsonResponse({
        success: true,
        messages: userMessages
    });
}

async function replySupportMessage(request, env) {
    const { messageId, reply, adminId } = await request.json();

    if (!messageId || !reply) {
        return jsonResponse({ error: 'Missing required fields' }, 400);
    }

    const message = await env.MESSAGES.get(`message:${messageId}`);
    if (!message) {
        return jsonResponse({ error: 'Message not found' }, 404);
    }

    const parsedMessage = JSON.parse(message);
    parsedMessage.replies.push({
        id: generateId(),
        text: reply,
        timestamp: new Date().toISOString(),
        isAdmin: true
    });

    await env.MESSAGES.put(`message:${messageId}`, JSON.stringify(parsedMessage));

    return jsonResponse({
        success: true,
        message: parsedMessage
    });
}

// ===== ADMIN FUNCTIONS =====
async function adminLogin(request, env) {
    const { username, password } = await request.json();

    if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
        return jsonResponse({ error: 'Invalid credentials' }, 401);
    }

    return jsonResponse({
        success: true,
        admin: {
            username: ADMIN_USERNAME,
            role: 'admin',
            token: generateToken()
        }
    });
}

async function getAdminRequests(request, env) {
    const allRequests = await env.ADMIN_REQUESTS.get('all_requests') || '[]';
    const requests = JSON.parse(allRequests);

    const messages = [];
    for (const messageId of requests) {
        const message = await env.MESSAGES.get(`message:${messageId}`);
        if (message) {
            messages.push(JSON.parse(message));
        }
    }

    return jsonResponse({
        success: true,
        requests: messages
    });
}

async function chargeUserFromAdmin(request, env) {
    const { userId, amount, packageName } = await request.json();

    if (!userId || !amount) {
        return jsonResponse({ error: 'Missing required fields' }, 400);
    }

    const userData = await env.USERS.get(`user:${userId}`);
    if (!userData) {
        return jsonResponse({ error: 'User not found' }, 404);
    }

    const user = JSON.parse(userData);
    user.balance += amount;

    const transaction = {
        id: generateId(),
        type: 'charge_from_admin',
        amount,
        packageName,
        timestamp: new Date().toISOString()
    };
    user.transactions.push(transaction);

    await env.USERS.put(`user:${userId}`, JSON.stringify(user));

    return jsonResponse({
        success: true,
        user,
        transaction
    });
}

async function getAdminConversations(request, env) {
    const allRequests = await env.ADMIN_REQUESTS.get('all_requests') || '[]';
    const requests = JSON.parse(allRequests);

    const conversations = [];
    for (const messageId of requests) {
        const message = await env.MESSAGES.get(`message:${messageId}`);
        if (message) {
            const parsedMessage = JSON.parse(message);
            conversations.push({
                ...parsedMessage,
                unreadCount: parsedMessage.replies.filter(r => !r.isAdmin).length
            });
        }
    }

    return jsonResponse({
        success: true,
        conversations
    });
}

// ===== UTILITY FUNCTIONS =====
function generateId() {
    return Math.random().toString(36).substr(2, 9).toUpperCase();
}

function generateToken() {
    return 'admin_' + generateId();
}

function jsonResponse(data, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            ...CORS_HEADERS,
            'Content-Type': 'application/json'
        }
    });
}
