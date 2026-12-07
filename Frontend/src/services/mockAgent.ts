// Mock Agent Shoper AI Service
// TODO: Replace with real API calls to your backend/LLM service

export interface AgentMessage {
  id: string;
  role: 'user' | 'agent';
  content: string;
  timestamp: string;
  actions?: BotAction[];
  suggestedChips?: string[];
}

export interface BotAction {
  type: 'update_chart';
  chartType: 'line' | 'bar' | 'pie';
  dataset: {
    labels: string[];
    data: number[];
    label?: string;
    secondaryData?: number[];
    secondaryLabel?: string;
  };
}

export interface AgentResponse {
  reply: string;
  timestamp: string;
  bot_actions?: BotAction[];
  suggested_chips?: string[];
}

const SAMPLE_DATASETS = {
  sales7d: {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    data: [1200, 1900, 1500, 2200, 2800, 3200, 2900],
    label: 'Sales (Last 7 Days)'
  },
  sales30d: {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    data: [12500, 15800, 14200, 18900],
    label: 'Sales (Last 30 Days)'
  },
  categories: {
    labels: ['Shoes', 'Shirts', 'Accessories', 'Pants', 'Jackets'],
    data: [8500, 6200, 4300, 5800, 7100],
    label: 'Revenue by Category'
  },
  comparison: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    data: [2100, 2300, 2800, 2400, 3100, 3500],
    secondaryData: [1800, 2100, 2200, 2600, 2800, 3200],
    label: 'Sneakers',
    secondaryLabel: 'Loafers'
  },
  forecast: {
    labels: ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7', 'Proj +1', 'Proj +2', 'Proj +3'],
    data: [2200, 2400, 2100, 2600, 2800, 3000, 2900, 3100, 3200, 3300],
    label: 'Sales + 3-Day Forecast'
  }
};

// Mock agent logic with keyword recognition
export async function sendMessageToAgent(payload: {
  userId?: string;
  message: string;
  context?: any;
}): Promise<AgentResponse> {
  const { message } = payload;
  const lowerMessage = message.toLowerCase();

  // Simulate network latency
  await new Promise(resolve => setTimeout(resolve, 400 + Math.random() * 800));

  // Sales intent
  if ((lowerMessage.includes('sales') || lowerMessage.includes('revenue')) && 
      (lowerMessage.includes('7') || lowerMessage.includes('week') || lowerMessage.includes('last'))) {
    return {
      reply: "Sure! Here's the sales data for the last 7 days. We've seen steady growth with a peak on Saturday.",
      timestamp: new Date().toISOString(),
      bot_actions: [{
        type: 'update_chart',
        chartType: 'line',
        dataset: SAMPLE_DATASETS.sales7d
      }],
      suggested_chips: ['Show revenue by category', 'Compare products', 'Forecast next week']
    };
  }

  // 30 day sales
  if ((lowerMessage.includes('sales') || lowerMessage.includes('revenue')) && 
      (lowerMessage.includes('30') || lowerMessage.includes('month'))) {
    return {
      reply: "Here's your monthly sales breakdown. Week 4 showed exceptional performance!",
      timestamp: new Date().toISOString(),
      bot_actions: [{
        type: 'update_chart',
        chartType: 'bar',
        dataset: SAMPLE_DATASETS.sales30d
      }],
      suggested_chips: ['Show 7-day trend', 'Category breakdown']
    };
  }

  // Category breakdown
  if (lowerMessage.includes('category') || lowerMessage.includes('categories') || 
      lowerMessage.includes('breakdown') || lowerMessage.includes('by product')) {
    return {
      reply: "Here's the revenue breakdown by product category. Shoes are leading, followed by Jackets and Pants.",
      timestamp: new Date().toISOString(),
      bot_actions: [{
        type: 'update_chart',
        chartType: 'pie',
        dataset: SAMPLE_DATASETS.categories
      }],
      suggested_chips: ['Show sales trend', 'Compare top products']
    };
  }

  // Comparison
  if (lowerMessage.includes('compare')) {
    const products = ['sneakers', 'loafers', 'shoes', 'shirts', 'accessories'];
    const mentioned = products.filter(p => lowerMessage.includes(p));
    
    return {
      reply: `Comparing ${mentioned.length > 0 ? mentioned.join(' and ') : 'products'} over the last 6 months. ${SAMPLE_DATASETS.comparison.label} shows stronger recent growth.`,
      timestamp: new Date().toISOString(),
      bot_actions: [{
        type: 'update_chart',
        chartType: 'line',
        dataset: SAMPLE_DATASETS.comparison
      }],
      suggested_chips: ['Show categories', 'Weekly sales']
    };
  }

  // Forecast
  if (lowerMessage.includes('forecast') || lowerMessage.includes('predict') || 
      lowerMessage.includes('projection')) {
    return {
      reply: "Based on current trends, here's a 3-day sales forecast. The projection shows continued growth.",
      timestamp: new Date().toISOString(),
      bot_actions: [{
        type: 'update_chart',
        chartType: 'line',
        dataset: SAMPLE_DATASETS.forecast
      }],
      suggested_chips: ['Current week sales', 'Category breakdown']
    };
  }

  // Help/Hello intent
  if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || 
      lowerMessage.includes('help') || lowerMessage === 'hey') {
    return {
      reply: "Hi! I'm Agent Shoper, your intelligent shopping and analytics assistant. I can show you sales trends, compare products, break down revenue by category, and even forecast future sales. What would you like to explore?",
      timestamp: new Date().toISOString(),
      suggested_chips: ['Show sales last 7 days', 'Revenue by category', 'Compare products', 'Forecast next week']
    };
  }

  // Default fallback
  return {
    reply: "I'm here to help with sales analytics and shopping insights! Try asking me about sales trends, product comparisons, category breakdowns, or sales forecasts.",
    timestamp: new Date().toISOString(),
    suggested_chips: ['Show sales last 7 days', 'Revenue by category', 'Compare Sneakers and Loafers', 'Forecast next 7 days']
  };
}

// Helper to generate unique IDs
export function generateId(): string {
  return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}
