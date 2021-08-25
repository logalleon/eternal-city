import React, { FC } from 'react'
import { Editable } from './Editable'

export type HeadingProps = {
  size: 1 | 2 | 3 | 4
}

export const Heading: FC<HeadingProps> = ({ size, children }) => {
  return (
    <Editable>
      <h1>{children}</h1>
    </Editable>
  )
}