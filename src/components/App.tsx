import { hot } from 'react-hot-loader';
import React, { useState } from 'react'
import { Editable } from './Editable';
import { Heading } from './Heading';

export const App = () => {

  const [count, setCount] = useState(0)

  return (
    <div>
      <Heading size={1}>Hello</Heading>
    </div>
  )


}

declare const module: any;
export default hot(module)(App);