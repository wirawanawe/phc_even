export const buildBackgroundStyle = (value) => {
  if (!value || typeof value !== 'string') {
    return {}
  }

  if (value.includes('gradient') || value.startsWith('#')) {
    return { background: value }
  }

  if (value.startsWith('url(')) {
    return {
      backgroundImage: value,
      backgroundSize: 'cover',
      backgroundPosition: 'center'
    }
  }

  return {
    backgroundImage: `url(${value})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center'
  }
}

