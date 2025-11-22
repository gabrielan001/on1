'use client';

import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

// Mock data
const mockStats = [
  { name: 'Total Agents', value: '12', change: '+2', changeType: 'positive' },
  { name: 'Active Tasks', value: '8', change: '-3', changeType: 'negative' },
  { name: 'Tasks Completed', value: '124', change: '+24%', changeType: 'positive' },
  { name: 'Success Rate', value: '98%', change: '+2%', changeType: 'positive' },
];

const recentActivity = [
  { id: 1, type: 'agent', action: 'Agent "Research Bot" completed task', time: '2 minutes ago' },
  { id: 2, type: 'task', action: 'New task created: "Analyze market trends"', time: '15 minutes ago' },
  { id: 3, type: 'system', action: 'System update completed', time: '1 hour ago' },
  { id: 4, type: 'agent', action: 'Agent "Data Processor" started new task', time: '2 hours ago' },
];

export default function DashboardPage() {
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return null; // Or a loading spinner
  }

  return (
    <div className="p-6">
      <div className="mb-8">
        <motion.h1 
          className="text-3xl font-bold mb-2"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          Dashboard
        </motion.h1>
        <p className="text-gray-400">Welcome back! Here's what's happening with your agents.</p>
      </div>

      {/* Stats Grid */}
      <motion.div 
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ staggerChildren: 0.1 }}
      >
        {mockStats.map((stat, index) => (
          <motion.div
            key={stat.name}
            className="bg-gray-800 p-6 rounded-xl border border-gray-700 hover:border-blue-500 transition-colors"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-gray-400">{stat.name}</p>
                <p className="text-2xl font-bold mt-1">{stat.value}</p>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                stat.changeType === 'positive' 
                  ? 'bg-green-900/50 text-green-400' 
                  : 'bg-red-900/50 text-red-400'
              }`}>
                {stat.change}
              </span>
            </div>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <motion.div 
          className="lg:col-span-2 bg-gray-800 rounded-xl p-6 border border-gray-700"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <h2 className="text-xl font-semibold mb-4">Recent Activity</h2>
          <div className="space-y-4">
            {recentActivity.map((activity, index) => (
              <motion.div 
                key={activity.id}
                className="flex items-start pb-4 border-b border-gray-700 last:border-0 last:pb-0"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * index }}
              >
                <div className="flex-shrink-0 h-10 w-10 rounded-full bg-blue-500/20 flex items-center justify-center mr-3">
                  {activity.type === 'agent' && '🤖'}
                  {activity.type === 'task' && '✅'}
                  {activity.type === 'system' && '⚙️'}
                </div>
                <div>
                  <p className="font-medium">{activity.action}</p>
                  <p className="text-sm text-gray-400">{activity.time}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div 
          className="bg-gray-800 rounded-xl p-6 border border-gray-700"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
        >
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <button 
              onClick={() => router.push('/agents/new')}
              className="w-full flex items-center justify-between p-3 rounded-lg bg-blue-600 hover:bg-blue-700 transition-colors"
            >
              <span>Create New Agent</span>
              <span>+</span>
            </button>
            <button 
              onClick={() => router.push('/tasks/new')}
              className="w-full flex items-center justify-between p-3 rounded-lg bg-gray-700 hover:bg-gray-600 transition-colors"
            >
              <span>Create New Task</span>
              <span>+</span>
            </button>
            <button 
              onClick={() => router.push('/memory')}
              className="w-full flex items-center justify-between p-3 rounded-lg bg-gray-700 hover:bg-gray-600 transition-colors"
            >
              <span>View Memory</span>
              <span>→</span>
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
