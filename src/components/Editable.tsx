import React, { FC, useState } from 'react'

export const Editable: FC<{}> = ({ children }) => {

  const [showEditMenu, setShowEditMenu] = useState(false)

  return (
    <div onMouseEnter={() => setShowEditMenu(true)} onMouseLeave={() => setShowEditMenu(false)}>
      {children}
      {showEditMenu ? <span>Edit Me</span> : null}
    </div>
  )

}