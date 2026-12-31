import { fireEvent, render, screen, waitFor, within } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import GenerateForm from '@/features/video-generation/components/GenerateForm.vue';
import { createImageFile } from '@tests/helpers/createImageFile';
import { TEST_MODEL } from '@tests/helpers/testModel';
import { KLING_45_PREVIEW } from '@/features/video-generation/models/kling45Preview';

function setup() {
  // accept 属性で弾かれないファイル（ドラッグや「すべてのファイル」選択）も検査する
  const user = userEvent.setup({ applyAccept: false });
  render(GenerateForm);
  return { user };
}

const referenceInput = () => screen.getByLabelText('参照画像を追加');
const firstFrameInput = () => screen.getByLabelText('最初のフレームを選択');
const lastFrameInput = () => screen.getByLabelText('最後のフレームを選択');
const framesTab = () => screen.getByRole('tab', { name: '最初・最後のフレーム' });
const referenceTab = () => screen.getByRole('tab', { name: '参照画像（9枚まで）' });
const generateButton = () => screen.getByRole('button', { name: /^生成（/ });
const promptInput = () => screen.getByLabelText('プロンプト');
const imageNames = () => screen.getAllByRole('img').map((image) => image.getAttribute('alt'));
const itemOf = (name: string) => screen.getByRole('img', { name }).closest('li')!;
const previewOf = (name: string) => screen.getByRole('img', { name }).parentElement!;

// jsdom には DataTransfer がない
const dataTransfer = { setData: () => {} };

async function selectCatAndDog() {
  const { user } = setup();
  await user.upload(referenceInput(), [createImageFile('cat.png'), createImageFile('dog.png')]);
  return { user };
}

describe('参照画像の並べ替え', () => {
  it('別の画像にドロップすると入れ替わり、@id は並び順のままになる', async () => {
    // Arrange: cat, dog の順に選んだ状態にする
    await selectCatAndDog();

    // Act: dog を cat の上へドラッグしてドロップする
    await fireEvent.dragStart(itemOf('dog.png'), { dataTransfer });
    await fireEvent.dragOver(itemOf('cat.png'), { dataTransfer });
    await fireEvent.drop(itemOf('cat.png'), { dataTransfer });

    // Assert: 並びが入れ替わり、先頭の dog が @image_1 になる
    expect(imageNames()).toEqual(['dog.png', 'cat.png']);
    expect(within(itemOf('dog.png')).getByText('@image_1')).toBeInTheDocument();
    expect(within(itemOf('cat.png')).getByText('@image_2')).toBeInTheDocument();
  });

  it('重ねている間は、入れ替え先の画像だけに幕をかける', async () => {
    // Arrange: cat, dog の順に選んだ状態にする
    await selectCatAndDog();

    // Act: dog を cat の上へドラッグする
    await fireEvent.dragStart(itemOf('dog.png'), { dataTransfer });
    await fireEvent.dragOver(itemOf('cat.png'), { dataTransfer });

    // Assert: 重ね先の cat だけが薄くなる
    expect(previewOf('cat.png')).toHaveClass('is-drop-target');
    expect(previewOf('dog.png')).not.toHaveClass('is-drop-target');
  });

  it('重なりから外れると幕を外す', async () => {
    // Arrange: dog を cat の上に重ねた状態にする
    await selectCatAndDog();
    await fireEvent.dragStart(itemOf('dog.png'), { dataTransfer });
    await fireEvent.dragOver(itemOf('cat.png'), { dataTransfer });

    // Act: cat の外へ出る
    await fireEvent.dragLeave(itemOf('cat.png'));

    // Assert: 幕は残らない
    expect(previewOf('cat.png')).not.toHaveClass('is-drop-target');
  });

  it('画面外からのドラッグでは幕をかけない', async () => {
    // Arrange: cat, dog の順に選んだ状態にする
    await selectCatAndDog();

    // Act: ドラッグの開始なしで、cat の上を通る
    await fireEvent.dragOver(itemOf('cat.png'), { dataTransfer });

    // Assert: 入れ替えの対象にはならない
    expect(previewOf('cat.png')).not.toHaveClass('is-drop-target');
  });
});

describe('生成の確認ダイアログ', () => {
  it('プロンプトが空の間は開けない', () => {
    // Arrange: 何も入力していないフォームを用意する
    setup();

    // Act: 操作せずに生成ボタンを調べる
    const button = generateButton();

    // Assert: ボタンは無効になっている
    expect(button).toBeDisabled();
  });

  it('生成を押すと、設定とコストを確認できる', async () => {
    // Arrange: 画像を2枚選び、プロンプトを入力する
    const { user } = await selectCatAndDog();
    await user.type(promptInput(), '猫と犬');

    // Act: 生成ボタンを押す
    await user.click(generateButton());

    // Assert: 送信前に内容と消費コストが見える
    const dialog = screen.getByRole('dialog', { name: '生成の確認' });
    expect(dialog).toHaveTextContent('Kling 4.5 Preview');
    expect(dialog).toHaveTextContent('480p');
    expect(dialog).toHaveTextContent('5秒');
    expect(dialog).toHaveTextContent('参照画像 2枚');
    expect(dialog).toHaveTextContent('2.10 ユニット');
  });

  it.each(['キャンセル', '閉じる', '生成する'])('「%s」を押すと閉じる', async (name) => {
    // Arrange: ダイアログを開く
    const { user } = setup();
    await user.type(promptInput(), '猫');
    await user.click(generateButton());

    // Act: ダイアログ内のボタンを押す
    await user.click(screen.getByRole('button', { name }));

    // Assert: ダイアログは閉じる
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('Esc キーで閉じる', async () => {
    // Arrange: ダイアログを開く
    const { user } = setup();
    await user.type(promptInput(), '猫');
    await user.click(generateButton());

    // Act: Esc キーを押す
    await user.keyboard('{Escape}');

    // Assert: ダイアログは閉じる
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

const aspectRatioSelect = () => screen.getByRole('combobox', { name: '縦横比' });
const aspectRatioHelp = () => screen.getByRole('button', { name: '縦横比の説明' });

describe('縦横比', () => {
  it('初期値は自動', async () => {
    // Arrange: 操作前のフォームを用意する
    setup();

    // Act: 縦横比の欄を調べる
    const select = aspectRatioSelect();

    // Assert: API の既定値にあたる自動が選ばれている（表示は選択肢の登録後）
    await waitFor(() => expect(select).toHaveTextContent('自動'));
  });

  it('選んだ比率は、確認ダイアログに表示される', async () => {
    // Arrange: プロンプトを入力し、縦横比の一覧を開く
    const { user } = setup();
    await user.type(promptInput(), '猫');
    aspectRatioSelect().focus();
    await user.keyboard('{Enter}');

    // Act: 9:16 をキーボードで選んでから生成を押す
    screen.getByRole('option', { name: '9:16' }).focus();
    await user.keyboard('{Enter}');
    await user.click(generateButton());

    // Assert: 選んだ比率が送信前の内容に含まれる
    expect(screen.getByRole('dialog')).toHaveTextContent('9:16');
  });

  it('開始フレームがあると、指定できなくなる', async () => {
    // Arrange: フレーム指定のタブを開く
    const { user } = setup();
    await user.click(framesTab());

    // Act: 開始フレームを選ぶ
    await user.upload(firstFrameInput(), createImageFile('first.png'));

    // Assert: 欄が無効になり、何の比率になるかが分かる
    expect(aspectRatioSelect()).toBeDisabled();
    expect(aspectRatioSelect()).toHaveTextContent('開始フレームの比率');
  });

  it('参照画像のタブに戻ると、指定できる状態に戻る', async () => {
    // Arrange: 開始フレームを選んで指定できない状態にする
    const { user } = setup();
    await user.click(framesTab());
    await user.upload(firstFrameInput(), createImageFile('first.png'));

    // Act: 参照画像のタブに戻る
    await user.click(referenceTab());

    // Assert: 元の選択のまま、再び選べる
    expect(aspectRatioSelect()).toBeEnabled();
    expect(aspectRatioSelect()).toHaveTextContent('自動');
  });

  it('説明のボタンにホバーすると、説明が表示される', async () => {
    // Arrange: 説明を開いていないフォームを用意する
    const { user } = setup();

    // Act: 説明のボタンにホバーする
    await user.hover(aspectRatioHelp());

    // Assert: 少し遅れて説明が現れる
    expect(await screen.findByRole('tooltip')).toHaveTextContent('プロンプト内の指定');
  });

  it('キーボードでボタンに移動しても、説明が表示される', async () => {
    // Arrange: 説明を開いていないフォームを用意する
    setup();

    // Act: 説明のボタンにフォーカスを移す
    aspectRatioHelp().focus();

    // Assert: マウスがなくても説明を読める
    expect(await screen.findByRole('tooltip')).toHaveTextContent('開始フレーム');
  });
});

describe('送信されない画像の案内', () => {
  const framesNotice = '開始・終了フレームは送信されません。';
  const referencesNotice = '参照画像は送信されません。';

  it('開いていないタブに画像がなければ表示しない', async () => {
    // Arrange: 参照画像だけを選んだ状態にする
    const { user } = setup();
    await user.upload(referenceInput(), createImageFile('cat.png'));

    // Act: フレーム指定のタブへ移ってから戻る
    await user.click(framesTab());
    await user.click(referenceTab());

    // Assert: フレームはないので案内は出ない
    expect(screen.queryByText(framesNotice)).not.toBeInTheDocument();
  });

  it('参照画像のタブでは、フレームがあるときに表示する', async () => {
    // Arrange: フレーム指定のタブで開始フレームを選ぶ
    const { user } = setup();
    await user.click(framesTab());
    await user.upload(firstFrameInput(), createImageFile('first.png'));

    // Act: 参照画像のタブに戻る
    await user.click(referenceTab());

    // Assert: フレームが使われないことが分かる
    expect(screen.getByText(framesNotice)).toBeInTheDocument();
  });

  it('フレーム指定のタブでは、参照画像があるときに表示する', async () => {
    // Arrange: 参照画像を1枚選んだ状態にする
    const { user } = setup();
    await user.upload(referenceInput(), createImageFile('cat.png'));

    // Act: フレーム指定のタブを開く
    await user.click(framesTab());

    // Assert: 参照画像が使われないことが分かる
    expect(screen.getByText(referencesNotice)).toBeInTheDocument();
  });
});

describe('プロンプトの文字数', () => {
  it('送信する文字数と使用率を表示する', async () => {
    // Arrange: 生成フォームを表示する
    setup();

    // Act: 前後に空白を付けて入力する
    await fireEvent.update(promptInput(), '  猫が歩く  ');

    // Assert: 送られない空白は数えない
    expect(promptInput()).toHaveAccessibleDescription(/4文字\s*0\.1%/);
  });

  it('上限を超えると、入力欄にエラーを紐づけて生成できなくする', async () => {
    // Arrange: 生成フォームを表示する
    setup();

    // Act: 英字以外を上限より1文字多く入力する
    await fireEvent.update(promptInput(), 'あ'.repeat(22_001));

    // Assert: 理由が入力欄に結び付き、送信はできない
    expect(promptInput()).toHaveAttribute('aria-invalid', 'true');
    expect(promptInput()).toHaveAccessibleDescription(/上限を超えています/);
    expect(generateButton()).toBeDisabled();
  });
});

describe('モデルの切り替え', () => {
  async function setupTwoModels() {
    const user = userEvent.setup();
    render(GenerateForm, { props: { models: [KLING_45_PREVIEW, TEST_MODEL] } });
    return { user };
  }

  async function selectTestModel(user: ReturnType<typeof userEvent.setup>) {
    screen.getByRole('combobox', { name: 'モデル' }).focus();
    await user.keyboard('{Enter}');
    screen.getByRole('option', { name: TEST_MODEL.label }).focus();
    await user.keyboard('{Enter}');
  }

  it('解像度の選択肢とコストが、選んだモデルのものになる', async () => {
    // Arrange: 2つのモデルを選べるフォームを表示する
    const { user } = await setupTwoModels();

    // Act: 別のモデルを選ぶ
    await selectTestModel(user);

    // Assert: 720p の選択肢が出て、5秒分の料金になる
    expect(screen.getByRole('radio', { name: '720p' })).toBeChecked();
    expect(screen.queryByRole('radio', { name: /480p/ })).not.toBeInTheDocument();
    expect(generateButton()).toHaveTextContent('5.00 ユニット');
  });

  it('参照画像が上限を超えると、画像を残して生成できなくする', async () => {
    // Arrange: 画像を3枚選び、プロンプトを入力する
    const { user } = await setupTwoModels();
    await user.upload(
      referenceInput(),
      [1, 2, 3].map((number) => createImageFile(`${number}.png`)),
    );
    await user.type(promptInput(), '猫');

    // Act: 上限が2枚のモデルを選ぶ
    await selectTestModel(user);

    // Assert: 3枚とも残り、エラーが出て生成できない
    expect(screen.getAllByRole('img')).toHaveLength(3);
    expect(screen.getByRole('alert')).toHaveTextContent('2枚まで');
    expect(generateButton()).toBeDisabled();
  });

  it('併用できるモデルでは、両方の画像を送り、未送信の案内を出さない', async () => {
    // Arrange: 別のモデルを選び、参照画像と開始フレームを入れる
    const { user } = await setupTwoModels();
    await selectTestModel(user);
    await user.upload(referenceInput(), createImageFile('cat.png'));
    await user.click(framesTab());
    await user.upload(firstFrameInput(), createImageFile('first.png'));
    await user.type(promptInput(), '猫');

    // Act: 確認ダイアログを開く
    await user.click(generateButton());

    // Assert: 両方が送信対象で、送られないという案内はない
    expect(screen.getByRole('dialog')).toHaveTextContent('参照画像 1枚、開始フレーム');
    expect(screen.queryByText(/送信されません/)).not.toBeInTheDocument();
  });

  it('プロンプトの上限も、選んだモデルのものを使う', async () => {
    // Arrange: 4.5 では上限内の41文字を入力する
    const { user } = await setupTwoModels();
    await fireEvent.update(promptInput(), 'あ'.repeat(41));

    // Act: 上限が40文字のモデルを選ぶ
    await selectTestModel(user);

    // Assert: 入力は残ったまま、超過になる
    expect(promptInput()).toHaveAttribute('aria-invalid', 'true');
    expect(generateButton()).toBeDisabled();
  });
});

describe('生成ボタンの幅', () => {
  it('最大コストの分の幅を、読み上げずに確保する', () => {
    // Arrange: 初期設定のフォームを用意する
    setup();

    // Act: 生成ボタンを取得する
    const button = generateButton();

    // Assert: 1080p、45秒の文字列を持つが、名前には含めない
    expect(button).toHaveTextContent('70.65 ユニット');
    expect(button).toHaveAccessibleName('生成（2.10 ユニット）');
  });
});

describe('画像の投稿', () => {
  describe('参照画像', () => {
    it('選ぶと、プレビューと @id が表示される', async () => {
      // Arrange: 生成フォームを表示する
      const { user } = setup();

      // Act: 画像を2枚選ぶ
      await user.upload(referenceInput(), [createImageFile('cat.png'), createImageFile('dog.png')]);

      // Assert: 両方のプレビューと、プロンプトで使う @id が見える
      expect(screen.getByRole('img', { name: 'cat.png' })).toBeInTheDocument();
      expect(screen.getByRole('img', { name: 'dog.png' })).toBeInTheDocument();
      expect(screen.getByText('@image_1')).toBeInTheDocument();
      expect(screen.getByText('@image_2')).toBeInTheDocument();
    });

    it('削除すると、その画像だけ消える', async () => {
      // Arrange: 画像を2枚選んだ状態にする
      const { user } = setup();
      await user.upload(referenceInput(), [createImageFile('cat.png'), createImageFile('dog.png')]);

      // Act: 1枚目の削除ボタンを押す
      await user.click(screen.getByRole('button', { name: '@image_1 を削除' }));

      // Assert: 1枚目だけが消え、2枚目は残る
      expect(screen.queryByRole('img', { name: 'cat.png' })).not.toBeInTheDocument();
      expect(screen.getByRole('img', { name: 'dog.png' })).toBeInTheDocument();
    });

    it('9枚になると、追加欄がなくなる', async () => {
      // Arrange: 生成フォームと、上限枚数のファイルを用意する
      const { user } = setup();
      const files = Array.from({ length: 9 }, (_, index) => createImageFile(`${index}.png`));

      // Act: 9枚をまとめて選ぶ
      await user.upload(referenceInput(), files);

      // Assert: 9枚表示され、それ以上は追加できない
      expect(screen.getAllByRole('img')).toHaveLength(9);
      expect(screen.queryByLabelText('参照画像を追加')).not.toBeInTheDocument();
    });

    it('対応していない形式は、エラーを表示する', async () => {
      // Arrange: 生成フォームを表示する
      const { user } = setup();

      // Act: 対応していない GIF を選ぶ
      await user.upload(referenceInput(), createImageFile('a.gif', { type: 'image/gif' }));

      // Assert: エラーが出て、プレビューは増えない
      expect(screen.getByRole('alert')).toHaveTextContent('jpg / png、30MB以下');
      expect(screen.queryByRole('img')).not.toBeInTheDocument();
    });

    it('タブを切り替えて戻っても、残っている', async () => {
      // Arrange: 画像を1枚選んだ状態にする
      const { user } = setup();
      await user.upload(referenceInput(), createImageFile('cat.png'));

      // Act: フレーム指定のタブへ移ってから戻る
      await user.click(framesTab());
      await user.click(referenceTab());

      // Assert: 選んだ画像は失われない
      expect(screen.getByRole('img', { name: 'cat.png' })).toBeInTheDocument();
    });
  });

  describe('エラーと案内', () => {
    it('参照画像のエラーは、追加欄に紐づけて表示する', async () => {
      // Arrange: 生成フォームを表示する
      const { user } = setup();

      // Act: 対応していない GIF を選ぶ
      await user.upload(referenceInput(), createImageFile('a.gif', { type: 'image/gif' }));

      // Assert: 追加欄が無効値になり、説明としてエラーが結び付く
      expect(referenceInput()).toHaveAttribute('aria-invalid', 'true');
      expect(referenceInput()).toHaveAccessibleDescription(/30MB以下/);
    });

    it('フレームのエラーは、選んだ欄にだけ表示する', async () => {
      // Arrange: 開始フレームを選んで、両方の欄を使えるようにする
      const { user } = setup();
      await user.click(framesTab());
      await user.upload(firstFrameInput(), createImageFile('first.png'));

      // Act: 終了フレームに対応していない形式を選ぶ
      await user.upload(lastFrameInput(), createImageFile('a.gif', { type: 'image/gif' }));

      // Assert: エラーは1つだけで、終了フレームの欄に結び付く
      expect(screen.getAllByRole('alert')).toHaveLength(1);
      expect(lastFrameInput()).toHaveAttribute('aria-invalid', 'true');
      expect(lastFrameInput()).toHaveAccessibleDescription(/30MB以下/);
    });

    it('選択していないタブの画像は、送信されないと案内する', async () => {
      // Arrange: 参照画像を1枚選んだ状態にする
      const { user } = setup();
      await user.upload(referenceInput(), createImageFile('cat.png'));

      // Act: フレーム指定のタブを開く
      await user.click(framesTab());

      // Assert: 参照画像が使われないことが分かる
      expect(screen.getByText('参照画像は送信されません。')).toBeInTheDocument();
    });
  });

  describe('開始・終了フレーム', () => {
    it('開始フレームがない間、終了フレームは選べない', async () => {
      // Arrange: 生成フォームを表示する
      const { user } = setup();

      // Act: フレーム指定のタブを開く
      await user.click(framesTab());

      // Assert: 終了フレームの欄は無効になっている
      expect(lastFrameInput()).toBeDisabled();
    });

    it('開始フレームを選ぶと、終了フレームを選べる', async () => {
      // Arrange: フレーム指定のタブを開く
      const { user } = setup();
      await user.click(framesTab());

      // Act: 開始フレームを選ぶ
      await user.upload(firstFrameInput(), createImageFile('first.png'));

      // Assert: 終了フレームの欄が有効になる
      expect(lastFrameInput()).toBeEnabled();
    });

    it('開始フレームを削除すると、終了フレームも消える', async () => {
      // Arrange: 開始と終了の両方を選んだ状態にする
      const { user } = setup();
      await user.click(framesTab());
      await user.upload(firstFrameInput(), createImageFile('first.png'));
      await user.upload(lastFrameInput(), createImageFile('last.png'));

      // Act: 開始フレームを削除する
      await user.click(screen.getByRole('button', { name: '最初のフレームを削除' }));

      // Assert: 両方のプレビューが消え、終了フレームの欄は無効に戻る
      expect(screen.queryByRole('img')).not.toBeInTheDocument();
      expect(lastFrameInput()).toBeDisabled();
    });
  });
});
