import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { trpc } from '../utils/trpc';

/**
 * タスクの型定義
 */
interface Task {
  id: number;
  startTime: string;
  endTime: string;
  description: string;
  durationHours: number;
}

/**
 * 日報の型定義
 */
interface DailyReport {
  id: number;
  date: string;
  notes: string | null;
  totalHours: number;
  tasks: Task[];
}

/**
 * 日報詳細ページ
 */
export function ViewReport() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [report, setReport] = useState<DailyReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadReport();
  }, [id]);

  const loadReport = async () => {
    if (!id) return;

    try {
      setLoading(true);
      const data = await trpc.dailyReports.getById.query({
        id: parseInt(id),
      });
      setReport(data);
      setError(null);
    } catch (err) {
      setError('日報の取得に失敗しました');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // 日付をフォーマット
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-500">読み込み中...</div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
          <p className="text-red-800">{error || '日報が見つかりません'}</p>
        </div>
        <button
          onClick={() => navigate('/')}
          className="text-blue-600 hover:text-blue-800"
        >
          ← 一覧に戻る
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">日報詳細</h2>
        <div className="space-x-4">
          <Link
            to={`/edit/${report.id}`}
            className="text-blue-600 hover:text-blue-800 font-medium"
          >
            ✏️ 編集
          </Link>
          <button
            onClick={() => navigate('/')}
            className="text-gray-600 hover:text-gray-800 font-medium"
          >
            ← 一覧に戻る
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        {/* 日付 */}
        <div className="mb-6">
          <h3 className="text-sm font-medium text-gray-500 mb-1">日付</h3>
          <p className="text-xl font-semibold text-gray-900">
            {formatDate(report.date)}
          </p>
        </div>

        {/* 総労働時間 */}
        <div className="mb-6 p-4 bg-blue-50 rounded-lg">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-700">
              総労働時間
            </span>
            <span className="text-3xl font-bold text-blue-600">
              {report.totalHours.toFixed(1)}時間
            </span>
          </div>
        </div>

        {/* タスク一覧 */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            タスク一覧
          </h3>
          <div className="space-y-3">
            {report.tasks.map((task, index) => (
              <div
                key={task.id}
                className="border border-gray-200 rounded-lg p-4 bg-gray-50"
              >
                <div className="flex justify-between items-start mb-2">
                  <span className="text-sm font-medium text-gray-500">
                    タスク {index + 1}
                  </span>
                  <span className="text-sm font-semibold text-blue-600">
                    {task.durationHours.toFixed(1)}時間
                  </span>
                </div>
                <div className="mb-2">
                  <span className="text-sm text-gray-600">
                    {task.startTime} 〜 {task.endTime}
                  </span>
                </div>
                <p className="text-gray-900">{task.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 気づき・感想 */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            気づき・感想
          </h3>
          {report.notes ? (
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-gray-900 whitespace-pre-wrap">{report.notes}</p>
            </div>
          ) : (
            <p className="text-gray-400 italic">記入なし</p>
          )}
        </div>
      </div>
    </div>
  );
}

