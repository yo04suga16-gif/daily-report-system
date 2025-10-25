import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { trpc } from '../utils/trpc';

/**
 * タスクの型定義
 */
interface Task {
  startTime: string;
  endTime: string;
  description: string;
}

/**
 * 新規日報登録ページ
 */
export function NewReport() {
  const navigate = useNavigate();
  const [date, setDate] = useState(() => {
    // 今日の日付をデフォルトに設定 (YYYY-MM-DD形式)
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [notes, setNotes] = useState('');
  const [tasks, setTasks] = useState<Task[]>([
    { startTime: '', endTime: '', description: '' },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // タスクを追加
  const addTask = () => {
    setTasks([...tasks, { startTime: '', endTime: '', description: '' }]);
  };

  // タスクを削除
  const removeTask = (index: number) => {
    if (tasks.length > 1) {
      setTasks(tasks.filter((_, i) => i !== index));
    }
  };

  // タスクの値を更新
  const updateTask = (index: number, field: keyof Task, value: string) => {
    const newTasks = [...tasks];
    newTasks[index][field] = value;
    setTasks(newTasks);
  };

  // 対応時間を計算 (HH:MM → 時間数)
  const calculateDuration = (startTime: string, endTime: string): number => {
    if (!startTime || !endTime) return 0;
    
    const [startHour, startMin] = startTime.split(':').map(Number);
    const [endHour, endMin] = endTime.split(':').map(Number);
    
    const startTotal = startHour + startMin / 60;
    const endTotal = endHour + endMin / 60;
    
    if (endTotal <= startTotal) return 0;
    
    return endTotal - startTotal;
  };

  // 総労働時間を計算
  const calculateTotalHours = (): number => {
    return tasks.reduce((total, task) => {
      return total + calculateDuration(task.startTime, task.endTime);
    }, 0);
  };

  // フォームを送信
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // バリデーション
    if (!date) {
      setError('日付を入力してください');
      return;
    }

    // タスクのバリデーション
    const validTasks = tasks.filter(
      (task) => task.startTime && task.endTime && task.description
    );

    if (validTasks.length === 0) {
      setError('少なくとも1つのタスクを入力してください');
      return;
    }

    // 時刻の妥当性チェック
    for (const task of validTasks) {
      if (calculateDuration(task.startTime, task.endTime) <= 0) {
        setError('終了時刻は開始時刻より後である必要があります');
        return;
      }
    }

    try {
      setLoading(true);
      await trpc.dailyReports.create.mutate({
        date,
        notes,
        tasks: validTasks,
      });
      
      // 成功したら一覧ページに戻る
      navigate('/');
    } catch (err: any) {
      setError(err.message || '日報の登録に失敗しました');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const totalHours = calculateTotalHours();

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">新規日報登録</h2>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-red-800">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6">
        {/* 日付 */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            日付 <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        {/* タスク一覧 */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-4">
            <label className="block text-sm font-medium text-gray-700">
              タスク <span className="text-red-500">*</span>
            </label>
            <button
              type="button"
              onClick={addTask}
              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              ➕ タスクを追加
            </button>
          </div>

          <div className="space-y-4">
            {tasks.map((task, index) => (
              <div
                key={index}
                className="border border-gray-200 rounded-lg p-4 bg-gray-50"
              >
                <div className="flex justify-between items-center mb-3">
                  <span className="text-sm font-medium text-gray-700">
                    タスク {index + 1}
                  </span>
                  {tasks.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeTask(index)}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      削除
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* 開始時刻 */}
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">
                      開始時刻
                    </label>
                    <input
                      type="time"
                      value={task.startTime}
                      onChange={(e) =>
                        updateTask(index, 'startTime', e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* 終了時刻 */}
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">
                      終了時刻
                    </label>
                    <input
                      type="time"
                      value={task.endTime}
                      onChange={(e) =>
                        updateTask(index, 'endTime', e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* 対応時間 (自動計算) */}
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">
                      対応時間
                    </label>
                    <div className="px-3 py-2 bg-gray-100 rounded-lg text-gray-700">
                      {calculateDuration(task.startTime, task.endTime).toFixed(
                        1
                      )}
                      時間
                    </div>
                  </div>
                </div>

                {/* タスク説明 */}
                <div className="mt-3">
                  <label className="block text-xs text-gray-600 mb-1">
                    タスク説明
                  </label>
                  <input
                    type="text"
                    value={task.description}
                    onChange={(e) =>
                      updateTask(index, 'description', e.target.value)
                    }
                    placeholder="例: 朝の会議と資料作成"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 総労働時間 */}
        <div className="mb-6 p-4 bg-blue-50 rounded-lg">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-700">
              総労働時間
            </span>
            <span className="text-2xl font-bold text-blue-600">
              {totalHours.toFixed(1)}時間
            </span>
          </div>
        </div>

        {/* 気づき・感想 */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            気づき・感想
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="今日の振り返りや気づいたことを記入してください"
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* ボタン */}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            disabled={loading}
          >
            キャンセル
          </button>
          <button
            type="submit"
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg disabled:opacity-50"
            disabled={loading}
          >
            {loading ? '登録中...' : '登録する'}
          </button>
        </div>
      </form>
    </div>
  );
}

