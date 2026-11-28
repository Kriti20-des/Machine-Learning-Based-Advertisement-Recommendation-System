import {
  Eye,
  TrendingUp,
  Search,
  Users,
  PenTool,
  MessageSquare,
  UserPlus,
  Share2,
  Heart,
  MessageCircle,
  BarChart3,
  Clock,
  Sparkles,
  UserCheck,
  ThumbsUp,
  Repeat2,
  Percent,
  Briefcase,
  ShieldCheck,
  Award,
} from 'lucide-react';

export const performanceOverview = [
  { label: 'Profile Views', value: '12,847', change: '+12%', trend: 'up', icon: Eye },
  { label: 'Post Impressions', value: '48,920', change: '+18%', trend: 'up', icon: TrendingUp },
  { label: 'Search Appearances', value: '3,412', change: '+5%', trend: 'up', icon: Search },
  { label: 'Total Followers', value: '14.3k', change: '+8%', trend: 'up', icon: Users },
];

export const weeklyActivity = [
  {
    title: 'Start a Post',
    description: 'Share updates, ideas, or project milestones with your network.',
    icon: PenTool,
    actionPath: '/'
  },
  {
    title: 'Comment on Feed',
    description: 'Join conversations and strengthen relationships in your feed.',
    icon: MessageSquare,
    actionPath: '/'
  },
  {
    title: 'Engage with Network',
    description: 'React to posts, celebrate wins, and stay visible to connections.',
    icon: UserPlus,
    actionPath: '/network'
  },
  {
    title: 'Share a Project',
    description: 'Showcase your latest work and invite feedback from peers.',
    icon: Share2,
    actionPath: '/projects'
  },
];

export const profileAnalyticsSummary = [
  { label: 'Profile Views Trend', value: '+24%', detail: 'vs. last 30 days', icon: TrendingUp },
  { label: 'Post Reach', value: '32.1k', detail: 'unique accounts reached', icon: BarChart3 },
  { label: 'Search Discoverability', value: '847', detail: 'appearances this month', icon: Search },
  { label: 'Connection Growth', value: '+186', detail: 'new connections', icon: Users },
];

export const engagementInsights = [
  { label: 'Total Reactions', value: '4,892', change: '+14%', icon: Heart },
  { label: 'Total Comments', value: '1,247', change: '+9%', icon: MessageCircle },
  { label: 'Total Shares', value: '638', change: '+6%', icon: Repeat2 },
  { label: 'Average Engagement Rate', value: '6.8%', change: '+2.1%', icon: Percent },
];

export const audienceInsights = [
  { label: 'New Followers', value: '428', detail: 'this month', icon: UserCheck },
  { label: 'Returning Visitors', value: '62%', detail: 'of profile views', icon: Users },
  { label: 'Most Active Audience Time', value: '6–9 PM', detail: 'weekdays', icon: Clock },
  { label: 'Top Performing Content Category', value: 'Software Engineering', detail: 'by engagement', icon: Sparkles },
];

export const verificationTierInsights = [
  { label: 'Identity Verification Tier', value: 'Premium Executive', detail: '★ Blue Verification Badge Active', icon: ShieldCheck },
  { label: 'Profile Trust Multiplier', value: '2.4x', detail: 'Higher search ranking priority', icon: Award },
];

export const recentActivity = [
  {
    id: 'act-1',
    type: 'follower',
    title: 'Morgan Lee started following you',
    time: '2 hours ago',
    icon: UserPlus,
    targetPath: '/network?tab=followers'
  },
  {
    id: 'act-2',
    type: 'interaction',
    title: 'Your post received 48 reactions and 12 comments',
    time: '5 hours ago',
    icon: ThumbsUp,
    targetPath: '/'
  },
  {
    id: 'act-3',
    type: 'visit',
    title: '23 profile visits from the Tech Community',
    time: 'Yesterday',
    icon: Eye,
    targetPath: '/profile'
  },
  {
    id: 'act-4',
    type: 'network',
    title: 'Alex Chen sent you a connection request',
    time: 'Yesterday',
    icon: Users,
    targetPath: '/network?tab=pending'
  },
  {
    id: 'act-5',
    type: 'interaction',
    title: 'LaunchFlow project was shared 8 times',
    time: '2 days ago',
    icon: Share2,
    targetPath: '/projects'
  },
];

export const quickActions = [
  { label: 'Create Post', icon: PenTool, path: '/' },
  { label: 'View Profile', icon: UserCheck, path: '/profile' },
  { label: 'Manage Network', icon: Users, path: '/network' },
  { label: 'Explore Projects', icon: Briefcase, path: '/projects' },
];

/**
 * Helper utility to get navigation paths for activity cards
 * @param {Object} activity - The activity object containing targetPath or type
 * @returns {string} The target route path
 */
export const getActivityActionRoute = (activity) => {
  if (activity?.targetPath) return activity.targetPath;
  switch (activity?.type) {
    case 'follower':
      return '/network?tab=followers';
    case 'network':
      return '/network?tab=pending';
    case 'visit':
      return '/profile';
    default:
      return '/';
  }
};