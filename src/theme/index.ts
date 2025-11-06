
const THEME_DEFAULT = {
  token: {
    colorPrimary: '#5372ec',
    colorError: '#F74439',
    colorLink: '#3054DD',
    borderRadius: 4,
    fontSize: 16,
    colorText: '#252631', // 以及文本
  },
  components: {
    Button: {
      paddingContentHorizontal: 12,
    },
  },
}

const THEME_BLUE = {
  token: {
    colorPrimary: '#029EF5',
    colorError: '#F74439',
    borderRadius: 4,
    fontSize: 16,
    colorText: '#252631', // 以及文本
  },
  components: {
    Button: {
      paddingContentHorizontal: 12,
    },
    Tag: {
      // colorSuccess: '#1DC76B',
      // colorSuccessBorder: 'rgba(29, 199, 107, 0.2)',
      // colorSuccessBg: 'rgba(29, 199, 107, 0.1)',
    },
  },
}

export {
  THEME_DEFAULT,
  THEME_BLUE
}
