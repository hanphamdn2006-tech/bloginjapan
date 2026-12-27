
export async function POST(request) {
  try {
    // 1. Kiểm tra phiên đăng nhập
    const token = request.headers
      .get('authorization')
      ?.replace('Bearer ', '');

    if (!token) {
      return Response.json(
        { error: 'Bạn cần đăng nhập.' },
        { status: 401 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    const auth = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${token}`
      }
    });

    if (!auth.ok) {
      return Response.json(
        { error: 'Phiên đăng nhập không hợp lệ.' },
        { status: 401 }
      );
    }

    // 2. Kiểm tra API Key
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return Response.json(
        { error: 'Chưa cấu hình GEMINI_API_KEY.' },
        { status: 500 }
      );
    }

    // 3. Nhận nội dung tiếng Việt
    const { sidebar_bio_vi = '', bio_vi = '' } =
      await request.json();

    if (!sidebar_bio_vi.trim() && !bio_vi.trim()) {
      return Response.json(
        { error: 'Vui lòng nhập nội dung giới thiệu tiếng Việt.' },
        { status: 400 }
      );
    }

    const prompt = `
Bạn là biên dịch viên chuyên nghiệp Việt - Anh - Nhật.

Hãy dịch hai nội dung dưới đây sang tiếng Anh và tiếng Nhật.

Yêu cầu:
- Giữ nguyên ý nghĩa và thông tin bản gốc.
- Không tự ý thêm thành tích hoặc thông tin.
- Văn phong tự nhiên, chuyên nghiệp, thân thiện.
- Giữ nguyên ngôi xưng.
- Tiếng Nhật phải tự nhiên, lịch sự.
- Nếu nội dung đầu vào trống, trả về chuỗi rỗng.

Dữ liệu:
${JSON.stringify({ sidebar_bio_vi, bio_vi })}

Chỉ trả về JSON với cấu trúc:
{
  "sidebar_bio_en": "",
  "sidebar_bio_ja": "",
  "bio_en": "",
  "bio_ja": ""
}
`;

    // 4. Gọi Gemini, giới hạn 60 giây
    const response = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }]
            }
          ],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.2
          }
        }),
        signal: AbortSignal.timeout(60000)
      }
    );

    const result = await response.json();

    if (!response.ok) {
      return Response.json(
        {
          error:
            result.error?.message ||
            `Gemini API lỗi (${response.status}).`
        },
        { status: response.status }
      );
    }

    // 5. Lấy kết quả
    const output =
      result.candidates?.[0]?.content?.parts
        ?.map(part => part.text || '')
        .join('')
        .trim();

    if (!output) {
      throw new Error('Gemini không trả về nội dung dịch.');
    }

    const translations = JSON.parse(output);

    return Response.json({
      sidebar_bio_en: translations.sidebar_bio_en || '',
      sidebar_bio_ja: translations.sidebar_bio_ja || '',
      bio_en: translations.bio_en || '',
      bio_ja: translations.bio_ja || ''
    });

  } catch (error) {
    const message =
      error.name === 'TimeoutError' ||
      error.name === 'AbortError'
        ? 'Gemini phản hồi quá lâu (hết thời gian chờ 60 giây).'
        : error.message || 'Không thể dịch nội dung.';

    return Response.json(
      { error: message },
      { status: 500 }
    );
  }
}
