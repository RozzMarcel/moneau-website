import React, { useState, useEffect } from 'react';
import { X, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface NewRiskProps {
  projectId: string;
  onClose: () => void;
  onSuccess: () => void;
}

function NewRisk({ projectId, onClose, onSuccess }: NewRiskProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nextRiskId, setNextRiskId] = useState<string>('');
  const [formData, setFormData] = useState({
    description: '',
    manager: '',
    impact: 1,
    probability: 1,
    mitigation: ''
  });

  // Prevent background scrolling when modal is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    loadNextRiskId();
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  const loadNextRiskId = async () => {
    try {
      // Get the highest existing risk ID to generate the next one
      const { data: existingRisks, error: fetchError } = await supabase
        .from('risk_register')
        .select('id')
        .order('id', { ascending: false })
        .limit(1);

      if (fetchError) throw fetchError;

      // Generate next risk ID
      let nextId = 'R001';
      if (existingRisks && existingRisks.length > 0) {
        const lastId = existingRisks[0].id;
        const lastNumber = parseInt(lastId.substring(1));
        const nextNumber = (lastNumber + 1).toString().padStart(3, '0');
        nextId = `R${nextNumber}`;
      }

      setNextRiskId(nextId);
    } catch (err) {
      console.error('Error loading next risk ID:', err);
      setNextRiskId('R001'); // Default fallback
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      setError(null);

      // Get the highest existing risk ID to generate the next one
      const { data: existingRisks, error: fetchError } = await supabase
        .from('risk_register')
        .select('id')
        .order('id', { ascending: false })
        .limit(1);

      if (fetchError) throw fetchError;

      // Generate next risk ID
      let nextRiskId = 'R001';
      if (existingRisks && existingRisks.length > 0) {
        const lastId = existingRisks[0].id;
        const lastNumber = parseInt(lastId.substring(1));
        const nextNumber = (lastNumber + 1).toString().padStart(3, '0');
        nextRiskId = `R${nextNumber}`;
      }

      const { error } = await supabase
        .from('risk_register')
        .insert({
          id: nextRiskId,
          project_id: projectId,
          description: formData.description,
          manager: formData.manager,
          impact: formData.impact,
          probability: formData.probability,
          mitigation: formData.mitigation
        });

      if (error) throw error;

      // Create activity event
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase
          .from('activity_events')
          .insert({
            project_id: projectId,
            type: 'risk',
            action: 'added',
            metadata: {
              title: formData.description.substring(0, 50) + (formData.description.length > 50 ? '...' : '')
            }
          });
      }

      onSuccess();
      onClose();
    } catch (err) {
      console.error('Error creating risk:', err);
      setError('Failed to create risk');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Risk ID Display */}
      {nextRiskId && (
        <div className="mb-6 p-4 bg-monaco-bronze/20 border border-monaco-bronze/40 rounded-lg">
          <div className="flex items-center justify-center">
            <span className="text-sm text-gray-200 mr-3">Risk ID:</span>
            <span className="text-2xl font-bold text-monaco-bronze">{nextRiskId}</span>
          </div>
        </div>
      )}

      {error && (
        <div className="mb-4 p-4 bg-red-500/10 rounded-lg flex items-center text-red-500 border border-red-500/20">
          <AlertCircle className="h-5 w-5 mr-2 flex-shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-200 mb-1">
            Description
          </label>
          <textarea
            rows={3}
            required
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full bg-gray-800 border-gray-700 rounded-lg focus:ring-monaco-bronze focus:border-monaco-bronze text-white"
            placeholder="Describe the risk"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-200 mb-1">
            Manager
          </label>
          <input
            type="text"
            required
            value={formData.manager}
            onChange={(e) => setFormData({ ...formData, manager: e.target.value })}
            className="w-full bg-gray-800 border-gray-700 rounded-lg focus:ring-monaco-bronze focus:border-monaco-bronze text-white"
            placeholder="Risk manager name"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-200 mb-1">
              Impact (1-5)
            </label>
            <select
              value={formData.impact}
              onChange={(e) => setFormData({ ...formData, impact: parseInt(e.target.value) })}
              className="w-full bg-gray-800 border-gray-700 rounded-lg focus:ring-monaco-bronze focus:border-monaco-bronze text-white"
            >
              <option value={1}>Very Low</option>
              <option value={2}>Low</option>
              <option value={3}>Medium</option>
              <option value={4}>High</option>
              <option value={5}>Very High</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-200 mb-1">
              Probability (1-5)
            </label>
            <select
              value={formData.probability}
              onChange={(e) => setFormData({ ...formData, probability: parseInt(e.target.value) })}
              className="w-full bg-gray-800 border-gray-700 rounded-lg focus:ring-monaco-bronze focus:border-monaco-bronze text-white"
            >
              <option value={1}>Very Low</option>
              <option value={2}>Low</option>
              <option value={3}>Medium</option>
              <option value={4}>High</option>
              <option value={5}>Very High</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-200 mb-1">
            Mitigation Plan
          </label>
          <textarea
            rows={3}
            value={formData.mitigation}
            onChange={(e) => setFormData({ ...formData, mitigation: e.target.value })}
            className="w-full bg-gray-800 border-gray-700 rounded-lg focus:ring-monaco-bronze focus:border-monaco-bronze text-white"
            placeholder="Describe how this risk will be mitigated"
          />
        </div>

        <div className="flex justify-end space-x-3 pt-6">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-gray-300 hover:text-white"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-monaco-bronze text-white rounded-lg hover:bg-monaco-bronze-light disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Creating...' : 'Add Risk Control Measure'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default NewRisk;