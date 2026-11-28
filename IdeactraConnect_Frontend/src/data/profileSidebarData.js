export const suggestedConnections = [
  { name: 'Priya Nair', role: 'Brand Strategist', mutual: 6 },
  { name: 'Chris Ortiz', role: 'Engineering Manager', mutual: 4 },
  { name: 'Nina Brooks', role: 'Product Marketing Lead', mutual: 9 },
];

export const quickActions = [
  { label: 'Create Post', path: '/' },
  { label: 'View Analytics', path: '/analytics' },
  { label: 'Manage Network', path: '/network' },
  { label: 'Explore Projects', path: '/projects' },
];

export const sidebarRecentActivity = [
  { title: 'Jessica liked your project update', time: '12m ago', type: 'like' },
  { title: 'Alex commented on your post', time: '1h ago', type: 'comment' },
  { title: '3 new profile visits today', time: '3h ago', type: 'visit' },
  { title: 'Sam accepted your connection', time: 'Yesterday', type: 'connection' },
];

export const activityFeedItems = [
  {
    type: 'post',
    user: 'Ariana Patel',
    action: 'shared a new project milestone',
    detail: 'LaunchFlow onboarding v2 is now live with improved conversion flows.',
    time: '2 hours ago',
    stats: { likes: 48, comments: 12 },
  },
  {
    type: 'like',
    user: 'Morgan Lee',
    action: 'liked your post',
    detail: 'Design systems scale best when teams share a single source of truth.',
    time: '5 hours ago',
    stats: { likes: 24, comments: 3 },
  },
  {
    type: 'comment',
    user: 'Alex Chen',
    action: 'commented on your update',
    detail: 'Great breakdown of the research process — would love to collaborate.',
    time: 'Yesterday',
    stats: { likes: 9, comments: 1 },
  },
  {
    type: 'connection',
    user: 'Jordan Taylor',
    action: 'connected with you',
    detail: 'Frontend Engineer at PixelWorks',
    time: '2 days ago',
    stats: null,
  },
];